/**
 * Oral French complete: contractions, fillers, reactions, agreement, polite
 * slang, verlan (recognize only), expressions, connectors, quantity/intensity
 * and spoken time — plus ready-to-use chunks grouped by real-life situation.
 * Written guides only — no audio.
 * `written` = standard/written form, `oral` = how it is really said.
 * `francais` = simple-French (A1) explanation, `example` = natural sentence
 * using the oral form.
 * register: "amis" = friends only, "neutre" = everyday,
 * "attention" = recognize it / use with great care (never with a boss,
 * in an interview, at the bank or with strangers).
 *
 * Data is authored as compact tuples and expanded by the helpers below so
 * every exported object carries the full field set. Notes for new entries
 * are generated per section + register (amis/attention notes always say
 * when NOT to use the form); older entries keep their original notes.
 */
export type OralSection =
  | "contractions" | "fillers" | "reactions" | "accord" | "argot"
  | "verlan" | "expressions" | "connecteurs" | "quantite" | "temps";
export type OralRegister = "amis" | "neutre" | "attention";
export type ChunkGroup =
  | "salutations" | "presentation" | "demander" | "telephone" | "travail"
  | "entretien" | "banque" | "logement" | "transport" | "courses"
  | "restaurant" | "sante" | "urgence" | "rendez-vous" | "refuser"
  | "remercier" | "amis" | "sentiments" | "opinions" | "raconter"
  | "association";

export interface OralEntry {
  id: string;
  section: OralSection;
  written: string;
  oral: string;
  darija: string;
  english: string;
  /** Français facile: simple-French explanation of meaning / use. */
  francais: string;
  register: OralRegister;
  noteDarija: string;
  noteEn: string;
  /** Natural sentence using the oral form. */
  example: string;
  /** authored CEFR band (lib/level section/register table) */
  level?: "A1" | "A2" | "B1" | "B2";
}

export interface Chunk {
  id: string;
  group: ChunkGroup;
  fr: string;
  darija: string;
  english: string;
  /** Français facile: what it means / when to say it, in simple French. */
  francais: string;
  /** When to use it, in Darija (Arabizi). */
  whenDarija: string;
  /** When to use it, in English. */
  whenEn: string;
  level?: "A1" | "A2" | "B1" | "B2";
}

/** Section metadata for consumers (tabs/labels), in display order. */
export const oralSections: {
  id: OralSection; emoji: string; darija: string; english: string; francais: string;
}[] = [
  { id: "contractions", emoji: "🗜️", darija: "Contractions", english: "Contractions", francais: "Les mots courts quand on parle vite" },
  { id: "fillers", emoji: "💭", darija: "Kelmat dyal tafkir", english: "Fillers", francais: "Les petits mots pour réfléchir" },
  { id: "reactions", emoji: "😲", darija: "Réactions", english: "Reactions", francais: "Réagir vite, comme les Français" },
  { id: "accord", emoji: "🤝", darija: "Accord w désaccord", english: "Agree / disagree", francais: "Dire oui, non, ou « ça dépend »" },
  { id: "argot", emoji: "😎", darija: "Argot poli", english: "Friendly slang", francais: "L'argot gentil du quotidien" },
  { id: "verlan", emoji: "🔄", darija: "Verlan (ghir 3refha)", english: "Verlan (recognize only)", francais: "Le verlan : comprendre, pas utiliser" },
  { id: "expressions", emoji: "💬", darija: "Expressions", english: "Expressions", francais: "Les expressions de tous les jours" },
  { id: "connecteurs", emoji: "🔗", darija: "Connecteurs", english: "Connectors", francais: "Relier les idées" },
  { id: "quantite", emoji: "📏", darija: "Quantité w intensité", english: "Quantity & intensity", francais: "Combien, et à quel point" },
  { id: "temps", emoji: "⏰", darija: "Lwa9t f l'oral", english: "Spoken time", francais: "Parler du temps" },
];

/** Chunk-group metadata for consumers, in display order. */
export const chunkGroups: {
  id: ChunkGroup; emoji: string; darija: string; english: string; francais: string;
}[] = [
  { id: "salutations", emoji: "👋", darija: "Salutations", english: "Greetings", francais: "Dire bonjour et au revoir" },
  { id: "presentation", emoji: "🙋", darija: "Présentation", english: "Introducing yourself", francais: "Se présenter" },
  { id: "demander", emoji: "🙏", darija: "Demander b politesse", english: "Asking politely", francais: "Demander poliment" },
  { id: "telephone", emoji: "📞", darija: "Téléphone", english: "On the phone", francais: "Au téléphone" },
  { id: "travail", emoji: "🧹", darija: "Lkhedma", english: "At work", francais: "Au travail" },
  { id: "entretien", emoji: "💼", darija: "Entretien d'embauche", english: "Job interview", francais: "L'entretien d'embauche" },
  { id: "banque", emoji: "🏦", darija: "La banque w les papiers", english: "Bank & paperwork", francais: "À la banque" },
  { id: "logement", emoji: "🏠", darija: "Logement w loyer", english: "Housing & rent", francais: "Le logement et le loyer" },
  { id: "transport", emoji: "🚆", darija: "Transport w RER", english: "Transport & RER", francais: "Les transports, le RER" },
  { id: "courses", emoji: "🛒", darija: "Les courses w souk", english: "Shopping & market", francais: "Les courses, le marché" },
  { id: "restaurant", emoji: "🍽️", darija: "Restaurant", english: "Restaurant", francais: "Au restaurant" },
  { id: "sante", emoji: "💊", darija: "Santé w pharmacie", english: "Health & pharmacy", francais: "La santé, la pharmacie" },
  { id: "urgence", emoji: "🚨", darija: "Urgence", english: "Emergencies", francais: "Les urgences" },
  { id: "rendez-vous", emoji: "📅", darija: "Rendez-vous", english: "Appointments", francais: "Les rendez-vous" },
  { id: "refuser", emoji: "🙅", darija: "Refuser w s'excuser", english: "Refusing & apologizing", francais: "Refuser poliment, s'excuser" },
  { id: "remercier", emoji: "🙏", darija: "Remercier", english: "Thanking", francais: "Dire merci" },
  { id: "amis", emoji: "👯", darija: "M3a shab", english: "With friends", francais: "Avec les amis" },
  { id: "sentiments", emoji: "❤️", darija: "Sentiments", english: "Feelings", francais: "Dire ce qu'on ressent" },
  { id: "opinions", emoji: "💭", darija: "Opinions", english: "Opinions", francais: "Donner son avis" },
  { id: "raconter", emoji: "📖", darija: "Raconter (hier/demain)", english: "Talking about yesterday/tomorrow", francais: "Raconter hier et demain" },
  { id: "association", emoji: "🤲", darija: "Associations (Linkee, COP1)", english: "Food-aid associations", francais: "L'aide alimentaire, avec respect" },
];

/* ---------------- tuple helpers ---------------- */

/** [id, written, oral, darija, english, francais, register, example, noteDarija?, noteEn?] */
type OralTuple = [
  string, string, string, string, string, string, OralRegister, string,
  (string | undefined)?, (string | undefined)?,
];

const SECTION_NOTE: Record<
  OralSection,
  { darija: (written: string, oral: string) => string; en: (written: string, oral: string) => string }
> = {
  contractions: {
    darija: (w, o) => `F lktaba kteb « ${w} », walakin f lhadra sari3a ghadi tsme3 « ${o} ».`,
    en: (w, o) => `Write « ${w} », but in fast speech you will hear « ${o} ».`,
  },
  fillers: {
    darija: (w) => `Kelma dyal lhadra: kat3awnek tfekker wla tkammel lphrase, ma3naha 9rib l « ${w} ».`,
    en: (w) => `A spoken filler: it helps you think or keep the sentence going; close to « ${w} ».`,
  },
  reactions: {
    darija: (w) => `Réaction sari3a f lhadra, ma3naha « ${w} ». Sta3melha melli tsme3 khbar jdid.`,
    en: (w) => `A quick spoken reaction meaning « ${w} ». Use it when you hear news.`,
  },
  accord: {
    darija: () => `Bach tgol wach rak mwafe9, machi mwafe9, wla b nuance, b tari9a 3adiya f lhadra.`,
    en: () => `For agreeing, disagreeing or adding nuance in everyday speech.`,
  },
  argot: {
    darija: (w) => `Argot 3adi dyal lhayat lyawmiya, ma3nah « ${w} ».`,
    en: (w) => `Everyday slang for « ${w} ».`,
  },
  verlan: {
    darija: (w) => `Verlan: kelma m9louba ma3naha « ${w} ». Ghir 3refha bach tfhem chabab, ma tsta3melhach nta.`,
    en: (w) => `Verlan (reversed slang) for « ${w} ». Recognize it to understand young people; don't use it yourself.`,
  },
  expressions: {
    darija: (w) => `Expression dyal lhayat lyawmiya, ma3naha « ${w} ».`,
    en: (w) => `An everyday expression meaning « ${w} ».`,
  },
  connecteurs: {
    darija: () => `Connecteur bach trabet joj afkar w tehder b tari9a tabi3iya.`,
    en: () => `A connector to link two ideas and sound natural.`,
  },
  quantite: {
    darija: () => `Bach tgol chhal, wla b chhal 9wi, b tari9a oral sahla.`,
    en: () => `For saying how much, or how strong, in easy spoken French.`,
  },
  temps: {
    darija: () => `Bach tehder 3la lwa9t f lhadra lyawmiya.`,
    en: () => `For talking about time in everyday speech.`,
  },
};

function withRegisterWarning(note: string, register: OralRegister, lang: "darija" | "en"): string {
  if (register === "neutre") return note;
  if (lang === "darija") {
    if (/ma tgol|ma tsta3melhach|ghir m3a shab|b hadar/i.test(note)) return note;
    return note + (register === "amis"
      ? " Ghir m3a shab: ma tgolhach f entretien, la banque wla m3a patron."
      : " Attention: ma tgolhach l patron, f entretien, la banque wla m3a nas ma kat3refhomch; 3refha ghir bach tfhem.");
  }
  if (/don't|only with|carefully|recognize/i.test(note)) return note;
  return note + (register === "amis"
    ? " Friends only: don't use it in a job interview, at the bank, or with a boss."
    : " Careful: don't use it with a boss, in an interview, at the bank, or with strangers; mainly recognize it.");
}

function oral(section: OralSection, rows: OralTuple[]): OralEntry[] {
  return rows.map(([id, written, oralForm, darija, english, francais, register, example, noteDarija, noteEn]) => ({
    id,
    section,
    written,
    oral: oralForm,
    darija,
    english,
    francais,
    register,
    noteDarija: withRegisterWarning(
      noteDarija ?? SECTION_NOTE[section].darija(written, oralForm), register, "darija"),
    noteEn: withRegisterWarning(
      noteEn ?? SECTION_NOTE[section].en(written, oralForm), register, "en"),
    example,
  }));
}

/** [id, fr, darija, english, francais] */
type ChunkTuple = [string, string, string, string, string];

const GROUP_WHEN: Record<ChunkGroup, { darija: string; en: string }> = {
  salutations: { darija: "Sta3melha f lawal wla f lakher dyal ay rencontre, b ihtiram w btesama.", en: "Use it at the start or end of any meeting, politely and with a smile." },
  presentation: { darija: "Sta3melha melli kat3arref b rassek l nas jdad, f entretien wla m3a shab.", en: "Use it when introducing yourself to new people, in an interview or with friends." },
  demander: { darija: "Sta3melha bach tleb chi haja b politesse; zid « s'il vous plaît » m3a nas li ma kat3refhomch.", en: "Use it to ask for something politely; add « s'il vous plaît » with people you don't know." },
  telephone: { darija: "Sta3melha f téléphone, m3a agence, recruteur wla administration.", en: "Use it on the phone, with an agency, a recruiter or an administration." },
  travail: { darija: "Sta3melha f lkhedma m3a chef wla collègues, b ihtiram.", en: "Use it at work with your boss or colleagues, respectfully." },
  entretien: { darija: "Sta3melha f entretien d'embauche: hder b chwiya, b ihtiram, w b « vous ».", en: "Use it in a job interview: speak slowly, respectfully, with « vous »." },
  banque: { darija: "Sta3melha f la banque wla m3a administration, b « vous » w b les papiers dyalek wajdin.", en: "Use it at the bank or with an administration, with « vous » and your papers ready." },
  logement: { darija: "Sta3melha m3a propriétaire wla agence dyal logement, 3la loyer wla mochkil f ddar.", en: "Use it with a landlord or housing agency, about rent or a problem at home." },
  transport: { darija: "Sta3melha f la gare, f RER wla f tri9 melli ttelef wla tbaghi tsawwel 3la tri9.", en: "Use it at the station, on the RER or in the street when you're lost or asking the way." },
  courses: { darija: "Sta3melha f souk, supermarché wla hanout, m3a vendeur.", en: "Use it at the market, supermarket or a shop, with the seller." },
  restaurant: { darija: "Sta3melha f restaurant wla café, m3a serveur b politesse.", en: "Use it in a restaurant or café, politely with the waiter." },
  sante: { darija: "Sta3melha 3nd tbib wla f pharmacie bach tcherrah chnou kayderrek.", en: "Use it at the doctor's or pharmacy to explain what hurts." },
  urgence: { darija: "Sta3melha ghir f urgence b sah: tleb lmosa3ada b sout 3ali w b woudouh.", en: "Use it only in a real emergency: ask for help loudly and clearly." },
  "rendez-vous": { darija: "Sta3melha bach tna99ech wa9t w makan dyal rendez-vous, wla tbdelo.", en: "Use it to arrange the time and place of a meeting, or to move it." },
  refuser: { darija: "Sta3melha bach trfed wla t3tader b politesse, bla ma tjrah l akhar.", en: "Use it to refuse or apologize politely, without hurting the other person." },
  remercier: { darija: "Sta3melha bach tchkor chi wahed 3awnek; lfrançais kaybghiw « merci » bzaf.", en: "Use it to thank someone who helped you; French people love hearing « merci »." },
  amis: { darija: "Sta3melha m3a shab b « tu », f jaww khfif w zwin.", en: "Use it with friends, with « tu », in a light, friendly mood." },
  sentiments: { darija: "Sta3melha bach tgol chnou kat7ess, m3a nas 9rab lik.", en: "Use it to say how you feel, with people close to you." },
  opinions: { darija: "Sta3melha bach t3ti rayek b ihtiram, w tsme3 ray l akhar.", en: "Use it to give your opinion respectfully, and listen to the other person." },
  raconter: { darija: "Sta3melha bach traconter chnou w9e3 lbareh wla chnou ghadi ydir ghdda.", en: "Use it to talk about what happened yesterday or what you'll do tomorrow." },
  association: { darija: "Sta3melha f association d'aide alimentaire (Linkee, COP1) b ihtiram w chokr l bénévoles.", en: "Use it at a food-aid association (Linkee, COP1), respectfully and thanking the volunteers." },
};

function chunk(group: ChunkGroup, rows: ChunkTuple[]): Chunk[] {
  return rows.map(([id, fr, darija, english, francais]) => ({
    id, group, fr, darija, english, francais,
    whenDarija: GROUP_WHEN[group].darija,
    whenEn: GROUP_WHEN[group].en,
  }));
}

/* ---------------- oral entries ---------------- */

export const oralEntries: OralEntry[] = [
  ...oral("contractions", [
    ["chuis", "je suis", "chuis", "ana (koun)", "I am", "« Je suis », quand on parle vite. On entend aussi « j'suis ».", "amis", "Chuis fatigué, je rentre à la maison.", "F l'oral, je suis katwelli chuis. Ktibha je suis f les documents.", "In speech je suis becomes chuis. Write je suis in documents."],
    ["tes", "tu es", "t'es", "nta / nti (koun)", "you are", "« Tu es », en court, avec les amis.", "amis", "T'es où, là ?", "Tu es kat9sar l t'es m3a shab.", "Tu es shortens to t'es with friends."],
    ["tas", "tu as", "t'as", "3ndek", "you have", "« Tu as », en court, quand on parle.", "amis", "T'as un stylo ?", "Tu as → t'as: T'as vu ? = wach chefti?", "Tu as → t'as: T'as vu ? = did you see?"],
    ["jte", "je te", "j'te", "ana ... lik", "I ... you", "« Je te », en court : j'te dis, j'te donne.", "amis", "J'te dis la vérité.", "Je te dis → j'te dis: kangol lik.", "Je te dis → j'te dis: I'm telling you."],
    ["ya", "il y a", "y a", "kayn / kayna", "there is / there are", "« Il y a », en court. C'est normal à l'oral.", "neutre", "Y a un problème avec le RER.", "Il y a katwelli y a f l'oral, w hta f lhadra l3adiya.", "Il y a becomes y a in speech, even in everyday talk."],
    ["chais-pas", "je ne sais pas", "chais pas", "ma 3reftch", "I don't know", "« Je ne sais pas », très vite et très court.", "amis", "Chais pas, demande à Karim.", "Je ne sais pas katdghlet l chais pas. Ma tktebhach f examen.", "Je ne sais pas compresses to chais pas. Don't write it in an exam."],
    ["chuis-pas", "je ne suis pas", "chuis pas", "ana machi", "I am not", "« Je ne suis pas », sans « ne », en court.", "amis", "Chuis pas d'accord avec toi.", "Ne kayt7iyed w je suis katwelli chuis: chuis pas fatigué.", "Ne drops and je suis becomes chuis: chuis pas fatigué."],
    ["jvais", "je vais", "j'vais", "ghadi nmchi", "I'm going", "« Je vais », en court, souvent avant un verbe.", "amis", "J'vais manger, j'ai faim.", "Je vais → j'vais, surtout qbel infinitif: j'vais manger.", "Je vais → j'vais, especially before an infinitive: j'vais manger."],
    ["faut", "il faut", "faut", "khass / darouri", "it is necessary / must", "« Il faut », sans « il ». Très normal à l'oral.", "neutre", "Faut partir tôt demain.", "Il faut → faut: Faut partir = khassna nmchiw.", "Il faut → faut: Faut partir = we have to leave."],
    ["tveux", "tu veux", "t'veux", "wach bghiti", "do you want", "« Tu veux », en court, dans les messages et à l'oral.", "amis", "T'veux un café ?", "T'veux katban f les messages w l'oral sari3, machi f ktaba rasmiya.", "T'veux appears in texts and fast speech, not in formal writing."],
    ["jpeux-pas", "je ne peux pas", "j'peux pas", "ma n9derch", "I can't", "« Je ne peux pas », sans « ne », en court.", "amis", "J'peux pas venir ce soir, je travaille.", "Je ne peux pas → j'peux pas: ne kayt7iyed dima f l'oral.", "Je ne peux pas → j'peux pas: ne almost always drops in speech."],
    ["tas-vu", "tu as vu", "t'as vu", "wach chefti", "did you see", "« Tu as vu », en court. Question très fréquente.", "amis", "T'as vu le match hier ?", "T'as vu ? soual kaytsta3mel bzaf f lhadra.", "T'as vu ? is a very common spoken question."],
    ["cest-pas", "ce n'est pas", "c'est pas", "machi / ma kaynch", "it is not", "« Ce n'est pas », sans « ne ».", "amis", "C'est pas grave, t'inquiète.", "Ce n'est pas → c'est pas: ne kayt7iyed.", "Ce n'est pas → c'est pas: ne drops."],
    ["je-sais-pas", "je ne sais pas", "je sais pas", "ma 3reftch (b tari9a 3adiya)", "I don't know (normal spoken form)", "« Je ne sais pas » sans « ne ». C'est l'oral normal.", "neutre", "Je sais pas où est la gare.", "F l'oral, ne kayt7iyed w kayba9a ghir pas.", "In speech, ne drops and only pas remains."],
    ["je-peux-pas-r", "je ne peux pas", "je peux pas", "ma n9derch (oral 3adi)", "I can't (normal spoken form)", "« Je ne peux pas » sans « ne ». Oral normal.", "neutre", "Je peux pas aujourd'hui, désolé.", "Nafs l9a3ida: pas bohda katkaffi f l'oral.", "Same rule: pas alone is enough in speech."],
    ["jai-pas", "je n'ai pas", "j'ai pas", "ma 3ndich", "I don't have", "« Je n'ai pas » sans « ne ».", "amis", "J'ai pas d'argent sur moi.", "J'ai pas d'argent = ma 3ndi flouss.", "J'ai pas d'argent = I have no money."],
    ["il-est-pas-la", "il n'est pas là", "il est pas là", "ma kaynch hna", "he is not here", "« Il n'est pas là » sans « ne ».", "amis", "Le patron ? Il est pas là.", "Ne kayt7iyed hta m3a il est.", "Ne drops with il est too."],
    ["je-veux-pas", "je ne veux pas", "je veux pas", "ma bghitch", "I don't want", "« Je ne veux pas » sans « ne ».", "amis", "Je veux pas de sucre, merci.", "Je veux pas = ma bghitch, b tari9a 3adiya f l'oral.", "Je veux pas = I don't want, normal in speech."],
    ["ya-pas", "il n'y a pas", "y a pas", "ma kaynch (y a pas)", "there is not", "« Il n'y a pas », très court.", "amis", "Y a pas de problème, entre.", "Y a pas de problème = ma kayn mochkil.", "Y a pas de problème = no problem."],
    ["je-comprends-pas", "je ne comprends pas", "je comprends pas", "ma fhemtch", "I don't understand", "« Je ne comprends pas » sans « ne ». Phrase très utile.", "neutre", "Pardon, je comprends pas, tu peux répéter ?", "Kelma mohima: golha bla khawf melli ma tfhemch.", "An important phrase: say it without fear when you don't understand."],
    ["tu-viens-pas", "tu ne viens pas ?", "tu viens pas ?", "wach ma ghadi tjich?", "aren't you coming?", "Question avec la voix, sans « ne » et sans « est-ce que ».", "amis", "Tu viens pas avec nous ?", "Soual b intonation, bla est-ce que w bla ne.", "A question by intonation, without est-ce que or ne."],
    ["on-y-va-pas", "on n'y va pas", "on y va pas", "ma ghadi nmchiwch", "we're not going", "« On n'y va pas » sans « ne ».", "amis", "Finalement, on y va pas, il pleut.", "On + verbe + pas: tari9a oral sahla.", "On + verb + pas: an easy spoken pattern."],
    ["ptit", "petit", "p'tit", "sghir", "small / little", "« Petit », en court : un p'tit café.", "amis", "On prend un p'tit café ?", "Petit kaywelli p'tit f l'oral sari3: un p'tit café.", "Petit becomes p'tit in fast speech: un p'tit café."],
    ["y-vient", "il vient", "y vient", "howwa jay", "he is coming (fast speech)", "« Il » devient « y » quand on parle vite.", "amis", "Y vient demain à la maison."],
    ["e-est-la", "elle est là", "è est là", "hiya kayna hna", "she is here (fast speech)", "« Elle » devient « è » quand on parle vite.", "amis", "È est là, dans la cuisine."],
    ["y-sont", "ils sont", "y sont", "homma kaynin", "they are (fast speech)", "« Ils » devient « y » à l'oral rapide.", "amis", "Y sont déjà partis."],
    ["on-y-va", "nous y allons", "on y va", "yallah nmchiw", "let's go / we're going there", "On dit « on » pour « nous », presque toujours à l'oral.", "neutre", "On y va ? Le train arrive."],
    ["zetes", "vous êtes", "z'êtes", "ntoma (liaison)", "you are (liaison sound)", "La liaison de « vous êtes » : on entend « vou-z-êtes ». À reconnaître.", "attention", "Vous z'êtes prêts ? On y va.", "Ghir 3ref ssout dyal liaison: kteb « vous êtes », w ma tgolch « z'êtes » bohda f entretien.", "Just recognize the liaison sound: write « vous êtes », and don't say « z'êtes » alone in an interview."],
    ["passke", "parce que", "passke", "hit / b sabab (oral sari3)", "because (fast speech)", "« Parce que », très vite : passke.", "amis", "Je peux pas, passke je travaille."],
    ["ptet", "peut-être", "p'têt'", "ymken (oral sari3)", "maybe (fast speech)", "« Peut-être », en très court.", "amis", "P'têt' demain, on verra."],
    ["maintenant-oral", "maintenant", "maint'nant", "daba (oral sari3)", "now (fast speech)", "« Maintenant », sans le « e » du milieu.", "amis", "Maint'nant, je dois partir."],
    ["che-pas", "je ne sais pas", "ché pas", "ma 3reftch (ktaba dyal message)", "I don't know (texting spelling)", "La même chose que « chais pas », écrit comme dans un message.", "amis", "Ché pas, j'ai pas vu.", "Nafs ma3na chais pas, ghir ktaba dyal les messages. Ma tktebhach f document officiel.", "Same meaning as chais pas, just texting spelling. Don't write it in an official document."],
    ["jveux", "je veux", "j'veux", "bghit", "I want (short)", "« Je veux », en court.", "amis", "J'veux partir tôt ce soir."],
    ["jpeux", "je peux", "j'peux", "n9der", "I can (short)", "« Je peux », en court.", "amis", "J'peux t'aider demain."],
    ["jdois", "je dois", "j'dois", "khassni", "I must / I have to (short)", "« Je dois », en court.", "amis", "J'dois appeler l'agence."],
    ["faut-pas", "il ne faut pas", "faut pas", "ma khassch", "must not / shouldn't", "« Il ne faut pas », sans « il » et sans « ne ».", "neutre", "Faut pas arriver en retard."],
    ["y-pleut", "il pleut", "y pleut", "katssb chta", "it's raining (fast speech)", "« Il pleut » avec « il » devenu « y ».", "amis", "Y pleut, prends un parapluie."],
    ["ell-arrive", "elle arrive", "ell'arrive", "hiya jaya", "she is arriving (fast speech)", "« Elle arrive », en court devant une voyelle.", "amis", "Ell'arrive dans cinq minutes."],
    ["y-zont", "ils ont", "y z'ont", "3ndhom (liaison)", "they have (liaison sound)", "« Ils ont » : on entend la liaison « y z'ont ». À reconnaître.", "attention", "Y z'ont un nouveau travail.", "Ghir 3ref ssout: kteb « ils ont », ma tgolch « y z'ont » f entretien wla document.", "Just recognize the sound: write « ils ont », don't say « y z'ont » in an interview or document."],
    ["on-va", "nous allons", "on va", "ghadi nmchiw", "we are going", "« Nous allons » devient « on va » à l'oral.", "neutre", "On va au marché samedi."],
    ["tas-pas", "tu n'as pas", "t'as pas", "ma 3ndekch", "you don't have (short)", "« Tu n'as pas », en court, sans « ne ».", "amis", "T'as pas vu mes clés ?"],
    ["vous-avez-pas", "vous n'avez pas", "vous avez pas", "ma 3ndkomch (b ihtiram, oral)", "you don't have (polite, spoken)", "Avec « vous » aussi, on enlève souvent « ne » à l'oral.", "neutre", "Vous avez pas de rendez-vous aujourd'hui ?"],
    ["ya-que", "il n'y a que", "y a que", "kayn ghir", "there is only", "« Il n'y a que », en court : seulement.", "amis", "Y a que deux places libres."],
    ["chais-rien", "je ne sais rien", "chais rien", "ma 3reft walou", "I know nothing (fast speech)", "« Je ne sais rien », très court.", "amis", "Chais rien de cette histoire."],
    ["jte-ldis", "je te le dis", "j'te l'dis", "kangolha lik", "I'm telling you (it)", "« Je te le dis », en très court.", "amis", "J'te l'dis, c'est vrai !"],
    ["tu-mdis", "tu me dis", "tu m'dis", "katgol liya", "you tell me (short)", "« Tu me dis », en court.", "amis", "Tu m'dis la vérité, hein ?"],
  ]),
  ...oral("fillers", [
    ["euh", "je réfléchis", "euh", "ah... (kanfekker)", "um / er", "Le petit mot quand on cherche ses mots.", "neutre", "Euh... je sais pas, attends."],
    ["bah", "eh bien (surprise douce)", "bah", "iwa / bah", "well (mild surprise)", "Petit mot de réaction douce, comme « ben ».", "amis", "Bah oui, c'est normal !"],
    ["ben", "eh bien", "ben", "iwa / safi", "well…", "On dit « ben » avant de répondre, pour réfléchir.", "amis", "Ben, je sais pas trop.", "Ben kelma dyal tafkir qbel jawab: Ben, je sais pas.", "Ben is a thinking word before answering: Ben, je sais pas."],
    ["tu-vois", "tu comprends ?", "tu vois", "fhemti? / katshouf", "you see / you know", "On dit « tu vois » pour vérifier : tu comprends ?", "amis", "C'est compliqué, tu vois ?"],
    ["tu-sais", "je te dis, écoute", "tu sais", "3refti / sma3", "you know", "On dit « tu sais » pour commencer ou expliquer.", "amis", "Tu sais, hier j'ai vu Karim."],
    ["genre", "par exemple / environ", "genre", "bhal / matalan (oral chabab)", "like / for example (youth speech)", "« Genre » = par exemple, ou à peu près. Mot des jeunes.", "amis", "Il arrive genre à huit heures."],
    ["quoi-final", "enfin, tu comprends", "quoi", "ya3ni / safi (f lakher dyal phrase)", "you know (end of sentence)", "« Quoi » à la fin d'une phrase : tu comprends.", "amis", "C'est difficile, quoi."],
    ["voila", "c'est fini / c'est ça", "voilà", "safi, hada howa", "there you go / that's it", "« Voilà » pour finir ou montrer quelque chose.", "neutre", "Voilà, c'est prêt !"],
    ["disons", "à peu près / par exemple", "disons", "ngolo / matalan", "let's say", "« Disons » pour donner un exemple ou un nombre à peu près.", "neutre", "Disons vingt euros, ça va ?"],
    ["comment-dire", "je cherche le mot", "comment dire", "kifach ngolha", "how can I say it", "On dit ça quand on cherche le bon mot.", "neutre", "C'est... comment dire... très fatigant."],
    ["je-veux-dire", "je veux expliquer", "je veux dire", "bghit ngol / ya3ni", "I mean", "Pour expliquer mieux ce qu'on veut dire.", "neutre", "Je veux dire, c'est pas facile tous les jours."],
    ["cest-a-dire", "cela veut dire", "c'est-à-dire", "ya3ni", "that is to say / meaning", "Pour expliquer avec d'autres mots.", "neutre", "Je suis intérimaire, c'est-à-dire je change souvent de travail."],
    ["en-gros", "en résumé simple", "en gros", "b ikhtissar / b shakl 3am", "basically / roughly", "« En gros » = en résumé, simplement.", "neutre", "En gros, le loyer est trop cher."],
    ["hein", "tu es d'accord ?", "hein", "yak? / sah?", "right? / eh?", "Petit mot à la fin : tu es d'accord ?", "amis", "C'est bon, hein ?"],
    ["bon", "alors, on commence", "bon", "safi / iwa (bach nbda)", "well / okay then", "« Bon » pour commencer ou changer de sujet.", "neutre", "Bon, on y va ?"],
    ["ecoute", "écoute-moi", "écoute", "sma3ni", "listen", "« Écoute » pour commencer une explication importante.", "amis", "Écoute, je vais t'expliquer."],
    ["attends", "un moment, je réfléchis", "attends", "tsenna / wa9ef chwiya", "wait (a moment)", "« Attends » quand on est surpris ou on réfléchit.", "amis", "Attends, c'est pas possible !"],
    ["on-va-dire", "à peu près, disons", "on va dire", "ngolo b ta9rib", "let's say / roughly", "Pour donner un nombre ou une idée à peu près.", "neutre", "On va dire une heure de trajet."],
    ["si-tu-veux", "si on peut dire", "si tu veux", "ila bghiti / b tari9a okhra", "if you like / so to speak", "Pour expliquer une idée simplement.", "amis", "C'est mon deuxième travail, si tu veux."],
    ["a-la-base", "au début / en principe", "à la base", "f lawal / f lassas", "originally / basically", "« À la base » = au début, en principe.", "amis", "À la base, je voulais travailler en cuisine."],
    ["limite", "presque / presque trop", "limite", "9rib / bzaf hta lhad", "almost / borderline", "« Limite » = presque, ou presque trop.", "amis", "J'étais limite en retard ce matin."],
    ["en-mode", "comme, dans le rôle de", "en mode", "bhal / en mode (oral chabab)", "like / in ... mode", "« En mode » = comme, dans un rôle. Mot des jeunes.", "amis", "Il est en mode patron aujourd'hui."],
    ["du-coup-exp", "donc, alors (suite)", "et du coup", "w donc / w men ba3d", "and so / and then", "« Et du coup » pour continuer une histoire.", "neutre", "Et du coup, tu as appelé l'agence ?", "Du coup kaytsta3mel bzaf f l'oral bach trabet joj afkar.", "Du coup is used a lot in speech to link two ideas."],
    ["en-fait-exp", "en réalité, je corrige", "en fait, non", "f lha9i9a, la (kanse77e7)", "actually, no (correcting myself)", "« En fait, non » pour corriger ce qu'on vient de dire.", "neutre", "En fait, non, c'est demain, pas aujourd'hui.", "En fait bach tssahhah wla tzid ma3louma.", "En fait corrects or adds information."],
    ["bref-exp", "en résumé, voilà", "bref, voilà", "b ikhtissar, safi", "in short, that's it", "« Bref, voilà » pour finir une longue histoire.", "neutre", "Bref, voilà, j'ai trouvé un travail.", "Bref bach tsali lhadra w tgol lkholassa.", "Bref ends a story with the summary."],
    ["tu-comprends", "tu comprends ce que je dis ?", "tu comprends", "fhemti chnou kangol?", "you understand?", "Pour vérifier que l'autre comprend.", "amis", "C'est loin, tu comprends ?"],
    ["vous-voyez", "vous comprenez ? (poli)", "vous voyez", "fhemto? (b ihtiram)", "you see? (polite)", "La forme polie de « tu vois », avec « vous ».", "neutre", "C'est un peu compliqué, vous voyez ?"],
    ["en-principe", "normalement, en théorie", "en principe", "f lmabda / normalement", "in principle / normally", "« En principe » = normalement, si tout va bien.", "neutre", "En principe, le virement arrive demain."],
  ]),
  ...oral("reactions", [
    ["ah-bon", "c'est vrai ? je ne savais pas", "ah bon ?", "ah b sah? ma kentch 3aref", "really? I didn't know", "Réaction quand on apprend quelque chose de nouveau.", "neutre", "— Je déménage samedi. — Ah bon ?"],
    ["ah-ouais", "c'est vrai ? (entre amis)", "ah ouais ?", "ah b sah? (m3a shab)", "oh yeah? really? (friends)", "Comme « ah bon », mais entre amis.", "amis", "Ah ouais ? Il a trouvé un travail ?"],
    ["serieux", "c'est vrai ? tu es sérieux ?", "sérieux ?", "b sah? rak sérieux?", "seriously? really?", "Réaction de surprise : c'est vrai ?", "amis", "Sérieux ? Le loyer augmente encore ?"],
    ["pas-possible", "ce n'est pas possible !", "c'est pas possible !", "ma ymkench!", "that's impossible! / no way!", "Grande surprise, bonne ou mauvaise.", "neutre", "C'est pas possible, encore en retard !"],
    ["oh-la-la", "quelle surprise / quel problème", "oh là là !", "oh là là! (surprise wla mochkil)", "oh dear! / wow!", "Surprise, problème ou admiration, selon la voix.", "neutre", "Oh là là, quel trafic aujourd'hui !"],
    ["ca-alors", "quelle surprise !", "ça alors !", "had chi ghrib!", "well I never! / wow!", "Grande surprise, un peu ancienne mais comprise.", "neutre", "Ça alors, tu es déjà là !"],
    ["javoue", "c'est vrai, je suis d'accord", "j'avoue", "kan3taref / b sah mtafe9", "I admit it / true, fair point", "« J'avoue » = c'est vrai, tu as raison.", "amis", "J'avoue, c'est pas facile."],
    ["trop-bien", "c'est excellent !", "trop bien !", "zwin bzaf!", "so good! / awesome!", "Réaction très positive, entre amis surtout.", "amis", "Trop bien, tu as le poste !"],
    ["bof", "pas très bien, moyen", "bof", "bof / machi zwin bzaf", "meh / so-so", "« Bof » = moyen, pas terrible, pas génial.", "amis", "— Ça va ? — Bof, fatigué."],
    ["mouais", "oui, mais pas convaincu", "mouais", "mouais / ah walakin machi m9tane3", "yeah, but not convinced", "Oui faible : je ne suis pas sûr.", "amis", "Mouais, on verra bien."],
    ["ah-non", "oh non, pas ça", "ah non !", "ah la!", "oh no!", "Réaction négative rapide.", "neutre", "Ah non, pas encore le RER en retard !"],
    ["oh-non", "oh non, quel dommage", "oh non !", "oh la, dommage", "oh no! (disappointment)", "Déception ou tristesse rapide.", "neutre", "Oh non, j'ai perdu mes clés."],
    ["incroyable", "c'est incroyable !", "incroyable !", "ma ytsedde9ch!", "incredible! / unbelievable!", "Très grande surprise.", "neutre", "Incroyable, il a tout fini en une heure !"],
    ["dommage", "c'est dommage", "dommage", "dommage / khsara", "what a pity / too bad", "On est triste pour quelque chose.", "neutre", "Dommage, tu peux pas venir."],
    ["pas-vrai", "ce n'est pas vrai !", "c'est pas vrai !", "machi b sah!", "no way! / that's not true!", "Surprise forte, on ne croit pas.", "amis", "C'est pas vrai, encore un problème de virement !"],
    ["c-est-fou", "c'est fou, incroyable", "c'est fou !", "had chi majnoun!", "that's crazy!", "Surprise forte, positive ou négative.", "amis", "C'est fou, ce prix pour un café !"],
    ["mais-non", "non, ce n'est pas vrai / pas du tout", "mais non !", "walakin la!", "no way! / of course not!", "Pour dire non avec surprise ou rassurer.", "neutre", "Mais non, c'est pas grave !"],
    ["pas-mal", "c'est assez bien", "pas mal !", "machi khayeb / mzyan chwiya", "not bad!", "Assez bien, mieux que prévu.", "neutre", "Pas mal, ton français progresse !"],
    ["dis-donc", "eh, dis-moi / quelle surprise", "dis donc !", "gol liya / dis donc", "hey! / well well!", "Pour appeler quelqu'un ou montrer sa surprise.", "amis", "Dis donc, tu es en avance aujourd'hui !"],
    ["tiens", "tiens, regarde / surprise", "tiens !", "khoud / chouf hadi", "here! / oh, look!", "Surprise, ou pour donner quelque chose.", "neutre", "Tiens, voilà ton ticket."],
    ["waouh", "quelle admiration !", "waouh !", "waouh! zwin bzaf", "wow!", "Grande admiration ou surprise positive.", "amis", "Waouh, quel beau travail !"],
    ["pff", "soupir, agacement", "pff", "pff (tanhida dyal l9ala9)", "pff (sigh of annoyance)", "Soupir : je suis fatigué ou agacé.", "amis", "Pff, encore une longue journée."],
    ["oula", "attention, surprise", "oula !", "oula! (surprise wla hadar)", "whoa! / careful!", "Surprise ou petit danger.", "amis", "Oula, fais attention à la marche !"],
    ["aie", "j'ai mal", "aïe !", "ay! kayderni", "ouch!", "Quand on a mal, d'un coup.", "neutre", "Aïe, je me suis cogné !"],
    ["mince", "zut, petit problème (poli)", "mince !", "mince! (mochkil sghir, poli)", "darn! / oh no (polite)", "Petit énervement, mais poli.", "neutre", "Mince, j'ai oublié mon pass."],
    ["zut", "petit problème, énervement léger", "zut !", "zut! (9ala9 khfif)", "damn! (mild)", "Petit énervement, entre amis surtout.", "amis", "Zut, le bus vient de partir."],
    ["ouais", "oui (entre amis)", "ouais", "ah / ouais (m3a shab)", "yeah", "« Oui » entre amis, décontracté.", "amis", "Ouais, je viens demain."],
    ["nan", "non (entre amis)", "nan", "la (m3a shab)", "nah / nope", "« Non » entre amis, décontracté.", "amis", "Nan, je peux pas ce soir."],
    ["bravo", "félicitations, bon travail", "bravo !", "bravo! a7san khadma", "bravo! / well done!", "Pour féliciter quelqu'un.", "neutre", "Bravo, tu as réussi l'entretien !"],
    ["quand-meme-exp", "enfin, quand même ! (surprise)", "ah quand même !", "ah quand même! (surprise)", "well, finally! / still though!", "Surprise : enfin, ou c'est beaucoup.", "neutre", "Ah quand même, trois heures de retard !", "Quand même = wakha hakdak: C'est cher quand même.", "Quand même = still: C'est cher quand même."],
    ["nimporte-quoi", "des bêtises", "n'importe quoi", "ay haja / hdra khawya", "nonsense / anything", "« N'importe quoi » = des bêtises. Attention, ça peut blesser.", "attention", "Il dit n'importe quoi, écoute pas.", "N'importe quoi ymken ykoun 9assah: sta3mlo b hadar, ma tgolouch l patron wla f entretien.", "N'importe quoi can sound harsh: use it carefully, don't say it to a boss or in an interview."],
    ["tant-pis", "c'est dommage, on accepte", "tant pis", "ma chi mochkil, n9blou", "too bad / never mind", "Mauvaise nouvelle, mais on accepte.", "neutre", "Le magasin est fermé ? Tant pis, on revient demain.", "Tant pis melli chi haja ma mchatsh mzyan w n9blouha.", "Tant pis when something goes wrong and we accept it."],
    ["tant-mieux", "c'est une bonne chose", "tant mieux", "ahsan / mzyan", "so much the better / good", "Bonne nouvelle, on est content.", "neutre", "Tu as le poste ? Tant mieux !", "Tant mieux l3aks dyal tant pis: khbar zwin.", "Tant mieux is the opposite of tant pis: good news."],
  ]),
  ...oral("accord", [
    ["carrement", "complètement / vraiment", "carrément", "b dabt / b ssah", "totally / absolutely", "Oui très fort : complètement d'accord.", "amis", "Carrément, c'est une bonne idée !", "Carrément ! = ah, b ssah! Jawab dyal mouwafa9a 9wiya.", "Carrément ! = yes, totally! A strong agreement."],
    ["daccord", "je suis d'accord, oui", "d'accord", "wakha / mtafe9", "okay / agreed", "Oui, on accepte. Très utile partout.", "neutre", "D'accord, à demain huit heures."],
    ["tout-a-fait", "complètement oui", "tout à fait", "b dabt / kamel", "absolutely / exactly", "Oui complet, poli aussi.", "neutre", "Tout à fait, c'est exactement ça."],
    ["exactement", "c'est exactement ça", "exactement", "b dabt had chi", "exactly", "C'est vrai, point par point.", "neutre", "Exactement, tu as compris."],
    ["cest-ca", "c'est ça, oui", "c'est ça", "hada howa / b dabt", "that's it / that's right", "Oui, c'est la bonne réponse.", "neutre", "C'est ça, la gare est à droite."],
    ["bien-sur", "évidemment, oui", "bien sûr", "b tabi3at lhal", "of course", "Oui évident, avec plaisir.", "neutre", "Bien sûr, je peux t'aider."],
    ["pas-du-tout", "non, vraiment pas", "pas du tout", "la, abadan", "not at all", "Non très fort.", "neutre", "Non, pas du tout, c'est pas mon sac."],
    ["pas-vraiment", "non, pas beaucoup", "pas vraiment", "la, machi bzaf", "not really", "Non doux : pas beaucoup.", "neutre", "Tu aimes ? — Pas vraiment."],
    ["ca-depend", "cela dépend", "ça dépend", "kay3tamed / 3la hssab", "it depends", "La réponse change selon la situation.", "neutre", "Ça dépend du jour et du travail."],
    ["pourquoi-pas", "oui, bonne idée", "pourquoi pas", "3lach la / fikra zwina", "why not", "Oui, on peut essayer.", "neutre", "Un café demain ? Pourquoi pas !"],
    ["je-suis-daccord", "je suis d'accord avec toi", "je suis d'accord", "ana mtafe9 m3ak", "I agree", "Dire son accord clairement.", "neutre", "Je suis d'accord avec toi."],
    ["pas-daccord", "je ne suis pas d'accord", "je suis pas d'accord", "ana machi mtafe9", "I don't agree (spoken)", "Dire son désaccord, sans « ne » à l'oral.", "neutre", "Je suis pas d'accord, c'est trop cher."],
    ["tu-as-raison", "tu as raison", "t'as raison", "3ndek lha9", "you're right (short)", "L'autre personne a raison.", "amis", "T'as raison, faut partir tôt."],
    ["cest-vrai", "c'est vrai", "c'est vrai", "b sah / had chi sah", "that's true", "On confirme une idée.", "neutre", "C'est vrai, Paris est cher."],
    ["absolument", "oui, complètement", "absolument", "b shakl kamel / ah bzaf", "absolutely", "Oui très fort, poli.", "neutre", "Absolument, je suis disponible."],
    ["evidemment", "bien sûr, c'est évident", "évidemment", "b tabi3at lhal / wadha", "obviously / of course", "C'est clair pour tout le monde.", "neutre", "Évidemment, il faut un CV."],
    ["bien-entendu", "bien sûr, entendu", "bien entendu", "b tabi3at lhal, tfahna", "of course / understood", "Oui poli, un peu formel.", "neutre", "Bien entendu, je vous rappelle demain."],
    ["ca-se-peut", "c'est possible", "ça se peut", "ymken / momkin", "that's possible / maybe", "Peut-être, c'est possible.", "neutre", "Ça se peut, on verra demain."],
    ["sans-doute", "probablement oui", "sans doute", "ghaliban ah", "probably / undoubtedly", "Probablement, presque sûr.", "neutre", "Sans doute, le train arrive bientôt."],
    ["oui-mais", "oui, mais attention", "oui mais", "ah walakin", "yes but", "Accord avec un problème après.", "neutre", "Oui mais c'est loin de chez moi."],
    ["en-partie", "un peu oui, un peu non", "en partie", "juz2iyan / chwiya ah chwiya la", "partly", "Accord partiel, nuance.", "neutre", "Je suis d'accord en partie."],
    ["jamais-vie", "jamais, impossible", "jamais de la vie", "abadan f hyati", "never in my life / no way", "Non très fort, entre amis.", "amis", "Jamais de la vie, je pars pas sans toi !"],
    ["hors-question", "impossible, non", "hors de question", "mostahil / mamnou3", "out of the question", "Non ferme et clair.", "neutre", "Hors de question de payer deux fois."],
  ]),
  ...oral("argot", [
    ["boulot", "le travail", "le boulot", "lkhedma", "work / job", "Le travail, en argot gentil.", "amis", "Je vais au boulot à six heures.", "Boulot = travail f l'oral. F entretien, gol travail.", "Boulot = work in speech. In an interview, say travail."],
    ["bosser", "travailler", "bosser", "khdem", "to work", "Travailler, entre amis.", "amis", "Je vais bosser demain matin.", "Bosser = travailler m3a shab.", "Bosser = to work, with friends."],
    ["fric", "l'argent", "le fric", "lflouss", "money (slang)", "L'argent, en argot. Attention avec les inconnus.", "attention", "J'ai pas de fric cette semaine.", "Fric argot: ma tgolouch l patron wla f la banque.", "Fric is slang: don't say it to a boss or at the bank."],
    ["pote", "un ami", "un pote", "sahbi", "a friend / mate", "Un ami, entre amis.", "amis", "C'est un pote du travail.", "Pote = ami, kelma dyal shab.", "Pote = friend, a word between friends."],
    ["truc", "une chose", "un truc", "chi haja", "a thing / stuff", "Une chose, quand on ne sait pas le nom.", "amis", "C'est quoi ce truc ?", "Truc melli ma 3reftch smiya dyal chi haja.", "Truc when you don't know the name of something."],
    ["machin", "une chose (nom oublié)", "un machin", "dak chi / hadak", "a thingy", "Comme « truc », nom oublié.", "amis", "Passe-moi le machin, là.", "Machin bhal truc, l chi haja nsiti smiyetha.", "Machin is like truc, for something whose name you forgot."],
    ["galere", "une difficulté", "une galère", "mochkil / tamara", "a hassle / struggle", "Une situation difficile.", "amis", "Le RER en retard, quelle galère !", "Galère = situation s3iba: C'est la galère.", "Galère = a tough situation: C'est la galère."],
    ["kiffer", "aimer beaucoup", "kiffer", "hbb bzaf / 3jebni bzaf", "to really like / love", "Aimer beaucoup, mot des jeunes.", "amis", "Je kiffe ce quartier.", "Je kiffe = 3jebni bzaf. Argot dyal chabab.", "Je kiffe = I really like it. Youth slang."],
    ["nickel", "parfait", "nickel", "mzyan bzaf / parfait", "perfect / great", "Parfait, très bien.", "amis", "Ton travail, c'est nickel.", "Nickel = parfait: C'est nickel.", "Nickel = perfect: C'est nickel."],
    ["sympa", "sympathique", "sympa", "zwin / latif", "nice / friendly", "Gentil, agréable. Mot du quotidien.", "neutre", "Le patron est sympa.", "Sympa = sympathique, kaytsta3mel hta f lhadra l3adiya.", "Sympa = nice, used in everyday talk too."],
    ["resto", "le restaurant", "le resto", "restaurant", "restaurant (short)", "Le restaurant, en court.", "neutre", "On va au resto samedi ?", "Resto 9sar dyal restaurant.", "Resto is short for restaurant."],
    ["dispo", "disponible", "dispo", "khawi / disponible", "available / free", "Disponible, libre, en court.", "amis", "T'es dispo demain ?", "T'es dispo demain ? = wach nta khawi ghdda?", "T'es dispo demain ? = are you free tomorrow?"],
    ["bagnole", "une voiture", "une bagnole", "tomobile", "a car (slang)", "Une voiture, en argot.", "amis", "Sa bagnole est en panne."],
    ["bouffer", "manger", "bouffer", "kla (b tari9a argot)", "to eat (slang)", "Manger, entre amis.", "amis", "On bouffe ensemble ce soir ?"],
    ["creve", "très fatigué", "crevé", "3yan bzaf", "exhausted / dead tired", "Très fatigué, sans énergie.", "amis", "Après le travail, je suis crevé."],
    ["flemme", "la paresse, pas envie", "la flemme", "l3agz / ma 3ndi gana", "laziness / can't be bothered", "Pas envie de faire quelque chose.", "amis", "J'ai la flemme de sortir."],
    ["mec", "un homme / un garçon", "un mec", "rajel / weld (argot)", "a guy", "Un homme, entre amis.", "amis", "C'est un mec sympa."],
    ["nana", "une femme (argot, attention)", "une nana", "bent / mra (argot, hadar)", "a girl / woman (slang, careful)", "Une femme, en argot. Peut être irrespectueux : à éviter.", "attention", "Il parle avec une nana au café.", "Nana ymken tkon machi mohtarama: ma tgolhach 3la mra, w ma tsta3melhach f entretien wla m3a nas ma kat3refhomch. Gol « une femme ».", "Nana can sound disrespectful: don't use it about a woman, and never in an interview or with strangers. Say « une femme »."],
    ["bidule", "une petite chose", "un bidule", "chi haja sghira", "a little thingy", "Petite chose sans nom, comme truc.", "amis", "C'est quoi ce bidule sur la table ?"],
    ["genial", "excellent", "génial", "ra2i3 / zwin bzaf", "great / brilliant", "Excellent, très bien.", "neutre", "C'est génial, tu as le poste !"],
    ["nul", "très mauvais", "nul", "khayeb bzaf / da3if", "rubbish / terrible", "Très mauvais, sans qualité.", "amis", "Ce film est nul."],
    ["chiant", "énervant, ennuyeux (attention)", "chiant", "m9elle9 / momill (hadar)", "annoying / boring (careful)", "Énervant ou ennuyeux. Mot un peu vulgaire : attention.", "attention", "Ce travail administratif, c'est chiant.", "Chiant kelma chwiya 9biha: ma tgolhach l patron, f entretien wla m3a nas kbar. Gol « ennuyeux » wla « embêtant ».", "Chiant is a bit crude: don't say it to a boss, in an interview or to older people. Say « ennuyeux » or « embêtant »."],
    ["marrant", "drôle, amusant", "marrant", "kaydahhek / zwin", "funny / amusing", "Drôle, qui fait rire.", "neutre", "Il est marrant, ton pote."],
    ["baraque", "une maison", "une baraque", "dar (argot)", "a house (slang)", "Une maison, en argot.", "amis", "Ils ont une grande baraque."],
    ["fringues", "les vêtements", "les fringues", "lhwaij", "clothes (slang)", "Les vêtements, entre amis.", "amis", "J'ai acheté des fringues au marché."],
    ["bouquin", "un livre", "un bouquin", "ktab (argot)", "a book (slang)", "Un livre, en argot gentil.", "amis", "Je lis un bouquin le soir."],
    ["cine", "le cinéma", "le ciné", "cinéma (9sar)", "the cinema / movies (short)", "Le cinéma, en court.", "neutre", "On va au ciné ce week-end ?"],
    ["apero", "l'apéritif entre amis", "l'apéro", "apéro m3a shab", "drinks with friends before dinner", "Boire et manger un peu entre amis, avant le dîner.", "amis", "On fait un apéro vendredi ?"],
    ["clope", "une cigarette (à reconnaître)", "une clope", "garo (ghir 3refha)", "a cigarette (recognize only)", "Une cigarette, en argot. À reconnaître seulement.", "attention", "Il fume une clope dehors.", "Clope ghir 3refha bach tfhem: ma tgolhach f entretien, la banque wla m3a patron. Gol « une cigarette » ila khassek.", "Recognize clope to understand: don't say it in an interview, at the bank or to a boss. Say « une cigarette » if you must."],
    ["thune", "l'argent (argot)", "la thune", "lflouss (argot)", "money / cash (slang)", "L'argent, en argot.", "attention", "Il me faut de la thune pour le loyer.", "Thune argot dyal lflouss: ma tgolhach f la banque, entretien wla m3a patron. Gol « l'argent ».", "Thune is slang for money: don't say it at the bank, in an interview or to a boss. Say « l'argent »."],
    ["pognon", "l'argent (argot familier)", "le pognon", "lflouss (argot 9dim)", "money / dough (slang)", "L'argent, argot un peu ancien.", "attention", "Tout ce pognon pour un petit studio !", "Pognon argot: ma tgolouch f la banque wla entretien. Gol « l'argent ».", "Pognon is slang: don't say it at the bank or in an interview. Say « l'argent »."],
    ["galerer", "avoir des difficultés", "galérer", "tamara / 3ndi machakil", "to struggle / have a hard time", "Avoir une vie ou une situation difficile.", "amis", "Je galère avec les papiers."],
    ["dingue", "fou, incroyable", "dingue", "majnoun / incroyable", "crazy / amazing", "Fou ou incroyable, entre amis.", "amis", "C'est dingue, ce prix !"],
    ["taf", "le travail (argot)", "le taf", "lkhedma (argot chabab)", "work / job (youth slang)", "Le travail, mot des jeunes.", "amis", "Je cherche du taf en ce moment."],
    ["bouffe", "la nourriture", "la bouffe", "lmakla (argot)", "food (slang)", "La nourriture, entre amis.", "amis", "La bouffe est bonne ici."],
    ["gosse", "un enfant (familier)", "un gosse", "weld sghir / tifl", "a kid", "Un enfant, familier.", "amis", "Les gosses jouent dans la cour."],
    ["gamin", "un enfant, un jeune garçon", "un gamin", "weld / chab sghir", "a kid / young boy", "Un enfant ou un jeune, familier.", "amis", "Quand j'étais gamin, je jouais dehors."],
    ["daronne", "la mère (argot, attention)", "la daronne", "lwalida (argot, hadar)", "mum (slang, careful)", "La mère, en argot des jeunes. À reconnaître.", "attention", "Sa daronne habite à Lyon.", "Daronne argot dyal chabab 3la lomm: ghir 3refha, ma tgolhach 3la omm chi wahed wla f entretien. Gol « sa mère ».", "Daronne is youth slang for mum: only recognize it, don't use it about someone's mother or in an interview. Say « sa mère »."],
    ["flic", "un policier (argot, attention)", "un flic", "boulissi (argot, hadar)", "a cop (slang, careful)", "Un policier, en argot. Jamais devant la police.", "attention", "Y a des flics à la gare.", "Flic argot: ma tgolhach 9oddam police wla f administration. Gol « un policier ».", "Flic is slang: don't say it in front of the police or in an administration. Say « un policier »."],
    ["naze", "très mauvais, cassé, fatigué", "naze", "khayeb / 3yan / mkesser", "rubbish / broken / wiped out", "Mauvais, cassé ou très fatigué.", "amis", "Mon téléphone est naze."],
    ["top", "excellent, parfait", "top", "top / parfait", "great / top", "Excellent, parfait, entre amis.", "amis", "Ton CV, il est top !"],
    ["style-adj", "élégant, beau", "stylé", "stylé / zwin f lbes", "stylish / cool-looking", "Beau, élégant, à la mode.", "amis", "Il est stylé, ton manteau."],
    ["canon", "très beau / très belle", "canon", "zwin bzaf (argot)", "gorgeous (slang)", "Très beau ou très belle, en argot.", "amis", "Elle est canon, cette voiture."],
    ["bourre", "ivre (attention)", "bourré", "sekran (hadar)", "drunk (careful)", "Ivre, après l'alcool. À reconnaître.", "attention", "Il était bourré samedi soir.", "Bourré ma3nah sekran: ghir 3refha, ma tgolhach 3la chi wahed f lkhedma wla entretien.", "Bourré means drunk: only recognize it, don't say it about someone at work or in an interview."],
    ["delire", "une blague, un truc fou", "un délire", "dahk / haja majnouna", "a joke / crazy thing", "Blague ou situation folle, entre amis.", "amis", "C'est un délire, cette histoire !"],
    ["kiff", "un grand plaisir", "un kiff", "farha kbira / plaisir", "a real pleasure / buzz", "Un grand plaisir, mot des jeunes.", "amis", "Le café du matin, c'est mon kiff."],
    ["oseille", "l'argent (argot à reconnaître)", "l'oseille", "lflouss (argot, 3refha)", "money (slang, recognize)", "L'argent, en argot. À reconnaître.", "attention", "Il a plein d'oseille.", "Oseille argot dyal lflouss: ghir 3refha, ma tgolhach f la banque wla entretien.", "Oseille is slang for money: only recognize it, don't say it at the bank or in an interview."],
    ["godasses", "les chaussures (argot)", "les godasses", "sbabat (argot)", "shoes (slang)", "Les chaussures, en argot.", "amis", "Tes godasses sont neuves ?"],
    ["embrouille", "un problème, une dispute", "une embrouille", "mochkil / khssam", "trouble / a dispute", "Problème ou dispute entre gens.", "amis", "Y a une embrouille au travail."],
    ["boulette", "une petite erreur", "une boulette", "ghalta sghira", "a blunder / slip-up", "Petite erreur bête.", "amis", "J'ai fait une boulette dans l'adresse."],
    ["flipper", "avoir peur, stresser", "flipper", "khayf / stressé (argot)", "to freak out / be scared", "Avoir peur, être stressé, entre amis.", "amis", "Je flippe avant l'entretien."],
    ["craquer", "ne plus tenir, abandonner", "craquer", "ma b9itch 9ader / steslemt", "to crack / give in", "Ne plus tenir, abandonner ou acheter par envie.", "amis", "Je vais craquer pour le gâteau."],
    ["gueule", "la bouche, le visage (vulgaire, à reconnaître)", "la gueule", "lfom / lwjah (kelma 9biha)", "mouth / face (crude, recognize only)", "La bouche, en mot vulgaire. À reconnaître seulement, ne jamais dire.", "attention", "Il fait la gueule aujourd'hui.", "Gueule kelma 9biha: « ta gueule » insulte. Ghir 3refha bach tfhem, ma tgolhach abadan l chi wahed.", "Gueule is crude: « ta gueule » is an insult. Only recognize it to understand, never say it to anyone."],
  ]),
  ...oral("verlan", [
    ["ouf", "fou / incroyable", "ouf", "majnoun / ma ytsedde9ch", "crazy / amazing (verlan)", "« Fou » à l'envers : incroyable.", "attention", "C'est ouf, ce concert !", "Ouf howa fou m9loub (verlan): C'est ouf ! Ghir 3refha, ma tsta3melhach f entretien.", "Ouf is fou reversed (verlan): C'est ouf ! Only recognize it, don't use it in an interview."],
    ["meuf", "une femme, une fille (verlan)", "une meuf", "bent (verlan, hadar)", "a girl / woman (verlan)", "« Femme » à l'envers. À reconnaître, pas à utiliser.", "attention", "C'est la meuf de Karim."],
    ["keuf", "un policier (verlan)", "un keuf", "boulissi (verlan)", "a cop (verlan)", "« Flic » à l'envers. À reconnaître seulement.", "attention", "Les keufs sont à la gare."],
    ["relou", "lourd, énervant (verlan)", "relou", "t9il / m9elle9 (verlan)", "annoying / heavy (verlan)", "« Lourd » à l'envers : énervant.", "attention", "Il est relou avec ses questions."],
    ["chelou", "louche, bizarre (verlan)", "chelou", "ghrib / machi normal (verlan)", "shady / weird (verlan)", "« Louche » à l'envers : bizarre, pas clair.", "attention", "Ce message est chelou."],
    ["zarbi", "bizarre (verlan)", "zarbi", "ghrib (verlan)", "weird (verlan)", "« Bizarre » à l'envers.", "attention", "C'est zarbi, ce bruit."],
    ["tema", "regarde ! (verlan)", "téma !", "chouf! (verlan)", "look! (verlan)", "« Mate » (regarde) à l'envers.", "attention", "Téma, il arrive !"],
    ["cheum", "moche (verlan)", "cheum", "9bih / machi zwin (verlan)", "ugly (verlan)", "« Moche » à l'envers.", "attention", "Ce bâtiment est cheum."],
    ["cimer", "merci (verlan, messages)", "cimer", "choukran (verlan, messages)", "thanks (verlan, texting)", "« Merci » à l'envers, dans les messages.", "attention", "Cimer pour ton aide !"],
    ["ouam", "moi (verlan)", "ouam", "ana (verlan)", "me (verlan)", "« Moi » à l'envers, entre jeunes.", "attention", "Ouam, je reste ici."],
    ["trome", "le métro (verlan)", "le tromé", "métro (verlan)", "the metro (verlan)", "« Métro » à l'envers.", "attention", "On prend le tromé ?"],
    ["ripou", "pourri, corrompu (verlan)", "ripou", "fased / pourri (verlan)", "rotten / corrupt (verlan)", "« Pourri » à l'envers : corrompu.", "attention", "Ce politicien est ripou."],
    ["venere", "énervé (verlan)", "vénère", "m9elle9 / ghdban (verlan)", "angry / wound up (verlan)", "« Énervé » à l'envers.", "attention", "Il est vénère ce matin."],
    ["chanme", "méchant, mais génial (verlan)", "chanmé", "9wi / génial (verlan chabab)", "wicked / awesome (verlan)", "« Méchant » à l'envers : génial, chez les jeunes.", "attention", "Ce son est chanmé !"],
  ]),
  ...oral("expressions", [
    ["ca-marche", "d'accord / ça fonctionne", "ça marche", "wakha / khdam", "okay / that works", "D'accord, ou ça fonctionne.", "neutre", "Demain à huit heures ? Ça marche.", "Ça marche = d'accord, wla chi haja khdama.", "Ça marche = okay, or something works."],
    ["tinquiete", "ne t'inquiète pas", "t'inquiète", "ma tkhaffch", "don't worry", "Ne t'inquiète pas, entre amis avec « tu ».", "amis", "T'inquiète, je m'en occupe.", "T'inquiète = ne t'inquiète pas, m3a tu ghir.", "T'inquiète = don't worry, only with tu."],
    ["ca-me-va", "cela me convient", "ça me va", "wakha, mnasbni", "that works for me", "C'est bien pour moi, j'accepte.", "neutre", "Vendredi soir, ça me va.", "Ça me va = ana mwafe9, lwa9t mnasbni.", "Ça me va = I agree, the time suits me."],
    ["pas-de-souci", "il n'y a pas de problème", "pas de souci", "ma kayn mochkil", "no worries", "Pas de problème, réponse polie.", "neutre", "Pas de souci, je peux attendre.", "Pas de souci jawab poli w 3adi.", "Pas de souci is a polite, everyday reply."],
    ["au-fait", "à propos", "au fait", "b lmonasaba", "by the way", "Pour changer de sujet ou ajouter une idée.", "neutre", "Au fait, tu as vu Karim ?", "Au fait bach tbdel lmawdo3.", "Au fait changes the topic."],
    ["laisse-tomber", "oublie cela", "laisse tomber", "khalli 3lik / nssa", "forget it / drop it", "Oublie, ce n'est pas important.", "amis", "Laisse tomber, c'est pas grave.", "Laisse tomber = nssa lmawdo3.", "Laisse tomber = forget the subject."],
    ["ca-y-est", "c'est fait / c'est prêt", "ça y est", "safi, salina / wjed", "that's it / done", "C'est fini, ou c'est prêt.", "neutre", "Ça y est, j'ai envoyé le CV !", "Ça y est = salina wla wjedna.", "Ça y est = done, or we're ready."],
    ["ca-roule", "ça va bien, d'accord", "ça roule", "wakha, kolchi mzyan", "all good / okay", "Comme « ça marche », entre amis.", "amis", "— Demain ? — Ça roule !"],
    ["cest-pas-grave", "ce n'est pas grave", "c'est pas grave", "machi mochkil kbir", "it's no big deal", "Ce n'est pas important, ne t'inquiète pas.", "neutre", "C'est pas grave, on recommence."],
    ["jen-ai-marre", "j'en ai assez, je suis fatigué de ça", "j'en ai marre", "3yit mn had chi / safi", "I'm fed up", "Je suis fatigué de cette situation.", "amis", "J'en ai marre des retards du RER."],
    ["ca-me-saoule", "ça m'énerve beaucoup (attention)", "ça me saoule", "kay9elle9ni bzaf (hadar)", "it really annoys me (careful)", "Ça m'énerve fort. Mot familier, attention.", "attention", "Ça me saoule, ce bruit tous les jours.", "Saouler hna ma3nah y9elle9: ma tgolhach l patron, f entretien wla m3a nas ma kat3refhomch. Gol « ça m'énerve ».", "Saouler here means to annoy: don't say it to a boss, in an interview or with strangers. Say « ça m'énerve »."],
    ["je-suis-creve", "je suis très fatigué", "je suis crevé", "ana 3yan bzaf lyoum", "I'm exhausted", "Je suis très fatigué, sans énergie.", "amis", "Je suis crevé, je vais dormir tôt."],
    ["jai-la-flemme", "je n'ai pas envie de le faire", "j'ai la flemme", "3ndi l3agz, ma bghit ndir walou", "I can't be bothered", "Pas envie de faire l'effort.", "amis", "J'ai la flemme de cuisiner ce soir."],
    ["on-verra", "on décidera plus tard", "on verra", "ghadi nchoufou men ba3d", "we'll see", "On décidera plus tard.", "neutre", "On verra demain pour le travail."],
    ["comme-tu-veux", "comme tu veux, d'accord", "comme tu veux", "kima bghiti", "as you like / up to you", "Je suis d'accord avec ton choix.", "amis", "— Café ou thé ? — Comme tu veux."],
    ["bon-courage", "courage, bonne chance pour l'effort", "bon courage", "bon courage / llah y3awnek", "good luck / hang in there", "Pour encourager quelqu'un qui travaille ou souffre.", "neutre", "Bon courage pour ton entretien !"],
    ["fais-gaffe", "fais attention (familier)", "fais gaffe", "rdd balek / hder", "watch out (familiar)", "Fais attention, entre amis.", "amis", "Fais gaffe, le sol est mouillé !"],
    ["vas-y", "allez, commence / pars", "vas-y", "yallah / sir", "go on / go ahead", "Allez, commence, ou pars.", "amis", "Vas-y, je t'écoute."],
    ["depeche-toi", "va plus vite", "dépêche-toi", "zreb / sir b sor3a", "hurry up", "Va plus vite, on est en retard.", "amis", "Dépêche-toi, le train arrive !"],
    ["tu-rigoles", "tu plaisantes ?", "tu rigoles ?", "wach katdahhek m3aya?", "are you joking?", "Tu plaisantes ? C'est une blague ?", "amis", "Tu rigoles ? Encore une augmentation ?"],
    ["sans-blague", "vraiment ? ce n'est pas une blague ?", "sans blague ?", "b sah, machi dahk?", "no kidding? really?", "Vraiment ? Tu es sérieux ?", "amis", "Sans blague, tu as le poste ?"],
    ["ca-va-aller", "tout va bien se passer", "ça va aller", "kolchi ghadi ykoun mzyan", "it'll be okay", "Pour rassurer : tout va bien aller.", "neutre", "Ça va aller, respire, tu es prêt."],
    ["je-te-jure", "je te promets, c'est vrai", "je te jure", "kan7lef lik / b sah", "I swear / honestly", "C'est vrai, je te promets.", "amis", "Je te jure, j'ai rien vu."],
    ["compte-sur-moi", "tu peux compter sur moi", "compte sur moi", "3awwel 3liya", "count on me", "Je vais t'aider, c'est sûr.", "neutre", "Compte sur moi pour demain."],
    ["je-m-en-occupe", "je m'en occupe, je le fais", "je m'en occupe", "ana ghadi ntkelef biha", "I'll take care of it", "Je fais cette chose pour toi.", "neutre", "Les courses ? Je m'en occupe."],
    ["ca-m-est-egal", "peu importe pour moi", "ça m'est égal", "ma kayhemnich / ay haja", "I don't mind / either way", "Les deux choix sont bien pour moi.", "neutre", "Thé ou café, ça m'est égal."],
    ["peu-importe", "ce n'est pas important", "peu importe", "ma kayhemch", "it doesn't matter", "Ce n'est pas important.", "neutre", "Peu importe l'heure, je suis libre."],
    ["comme-dhab", "comme d'habitude", "comme d'hab", "kima l3ada (9sar)", "as usual (short)", "Comme d'habitude, en court.", "amis", "Comme d'hab, le RER est en retard."],
    ["ca-arrive", "cela arrive parfois", "ça arrive", "kayw9e3 chi merrat", "it happens", "C'est normal, ça arrive à tout le monde.", "neutre", "Tu as oublié ? Ça arrive."],
    ["cest-la-vie", "c'est la vie, on accepte", "c'est la vie", "hadi hiya lhayat", "that's life", "On accepte les choses difficiles.", "neutre", "Le poste est pris ? C'est la vie."],
    ["bonne-chance", "bonne chance", "bonne chance", "bonne chance / llah ywaf9ek", "good luck", "Je te souhaite de réussir.", "neutre", "Bonne chance pour l'examen !"],
    ["fais-attention", "fais attention", "fais attention", "rdd balek (poli)", "be careful", "Sois prudent, regarde bien.", "neutre", "Fais attention en traversant."],
    ["prends-soin", "prends soin de toi", "prends soin de toi", "thella f rassek", "take care of yourself", "Phrase douce pour dire au revoir.", "neutre", "Prends soin de toi, à bientôt."],
    ["repose-toi", "repose-toi, dors bien", "repose-toi", "rtah / n3es mzyan", "get some rest", "Repose ton corps, dors.", "neutre", "Tu es fatigué, repose-toi."],
    ["pas-bete", "ce n'est pas bête, bonne idée", "c'est pas bête", "machi ghbi / fikra zwina", "that's not a bad idea", "Bonne idée, intelligent.", "amis", "C'est pas bête, on essaie."],
    ["ca-tombe-bien", "c'est le bon moment", "ça tombe bien", "ja f wa9to", "that works out well / good timing", "C'est parfait, au bon moment.", "neutre", "Tu cherches du travail ? Ça tombe bien !"],
    ["coup-de-main", "une petite aide", "un coup de main", "mosa3ada sghira", "a helping hand", "Une petite aide rapide.", "neutre", "Tu peux me donner un coup de main ?"],
    ["coup-de-fil", "un appel téléphonique", "un coup de fil", "appel téléphonique", "a phone call", "Un appel au téléphone.", "neutre", "Passe-moi un coup de fil ce soir."],
    ["ca-fait-longtemps", "cela fait longtemps", "ça fait longtemps", "had chi mn zman", "it's been a long time", "On ne s'est pas vus depuis longtemps.", "neutre", "Ça fait longtemps ! Tu vas bien ?"],
    ["ca-fait-plaisir", "cela fait plaisir", "ça fait plaisir", "kayfarrah / kay3jeb", "that's nice / it makes me happy", "Ça rend heureux.", "neutre", "Ton message, ça fait plaisir."],
    ["je-te-laisse", "je dois partir, au revoir", "je te laisse", "ghadi nmchi, bslama", "I have to go (on phone/in person)", "Je pars maintenant, au revoir.", "amis", "Je te laisse, je travaille demain tôt."],
    ["faut-que-jy-aille", "il faut que j'y aille", "faut que j'y aille", "khassni nmchi daba", "I have to go now", "Je dois partir maintenant.", "amis", "Faut que j'y aille, le train arrive."],
    ["je-m-en-fous", "je m'en fiche complètement (attention)", "je m'en fous", "ma kayhemnich abadan (hadar)", "I don't care at all (careful)", "Je ne m'intéresse pas du tout. Mot fort : attention.", "attention", "Je m'en fous de ce qu'il dit.", "Je m'en fous kelma 9wiya w chwiya 9biha: ma tgolhach l patron, f entretien wla m3a nas kbar. Gol « ça m'est égal ».", "Je m'en fous is strong and a bit crude: don't say it to a boss, in an interview or to older people. Say « ça m'est égal »."],
    ["on-se-voit-quand", "quand est-ce qu'on se voit ?", "on se voit quand ?", "imta ghadi ntchoufou?", "when shall we meet?", "Question entre amis pour un rendez-vous.", "amis", "On se voit quand, ce week-end ?"],
  ]),
  ...oral("connecteurs", [
    ["parce-que", "parce que", "parce que", "hit / b sabab", "because", "Pour donner la raison, après « pourquoi ».", "neutre", "Je reste parce que je suis fatigué.", "Parce que kayjawb 3la pourquoi.", "Parce que answers pourquoi."],
    ["du-coup", "donc (oral)", "du coup", "donc", "so (spoken)", "« Donc », très fréquent à l'oral.", "neutre", "Il pleut, du coup je reste à la maison.", "Du coup = donc f l'oral.", "Du coup = donc in speech."],
    ["en-fait", "en réalité", "en fait", "f lha9i9a", "actually / in fact", "Pour corriger ou préciser.", "neutre", "En fait, je travaille demain, pas aujourd'hui.", "En fait bach tssahhah fikra.", "En fait corrects an idea."],
    ["bref", "en résumé", "bref", "b ikhtissar", "in short", "Pour finir avec le résumé.", "neutre", "Bref, j'ai trouvé un travail.", "Bref l lkholassa.", "Bref for the summary."],
    ["donc", "donc", "donc", "donc / idan", "so / therefore", "Pour le résultat d'une idée.", "neutre", "Je suis fatigué, donc je dors tôt.", "Donc l natija.", "Donc for the result."],
    ["alors", "alors", "alors", "idan / iwa", "so / then", "Pour commencer une question ou un résultat.", "neutre", "Alors, tu viens demain ?", "Alors bach tbda soual wla natija: Alors, tu viens ?", "Alors starts a question or a result: Alors, tu viens ?"],
    ["mais", "mais", "mais", "walakin", "but", "Pour opposer deux idées.", "neutre", "C'est cher, mais c'est bon.", "Mais l tana9od.", "Mais for contrast."],
    ["quand-meme", "malgré tout", "quand même", "wakha hakdak", "still / anyway", "Malgré le problème, on continue.", "neutre", "C'est cher quand même.", "Quand même = wakha hakdak.", "Quand même = still, anyway."],
    ["dabord", "d'abord", "d'abord", "lawal", "first", "Première idée, premier moment.", "neutre", "D'abord je me lève, ensuite je mange.", "D'abord, ensuite, enfin: tartib dyal lafkar.", "D'abord, ensuite, enfin: ordering ideas."],
    ["ensuite", "ensuite", "ensuite", "men ba3d", "then / next", "Après la première chose.", "neutre", "Ensuite, je prends le RER.", "Ensuite ba3d d'abord.", "Ensuite comes after d'abord."],
    ["enfin", "enfin", "enfin", "f lakher", "finally", "À la fin, ou soulagement : enfin !", "neutre", "Enfin, le train arrive !", "Enfin l lakher, wla l irtiyah: Enfin !", "Enfin for the end, or relief: Enfin !"],
    ["par-exemple", "par exemple", "par exemple", "matalan", "for example", "Pour donner un exemple.", "neutre", "Par exemple, je travaille le samedi.", "Par exemple bach t3ti mital.", "Par exemple gives an example."],
    ["en-plus", "en plus", "en plus", "zid 3la had chi", "in addition / besides", "Pour ajouter une idée.", "neutre", "En plus, c'est près de chez moi.", "En plus bach tzid fikra.", "En plus adds an idea."],
    ["par-contre", "par contre", "par contre", "b l3aks", "on the other hand", "Pour opposer, comparer.", "neutre", "C'est petit, par contre c'est pas cher.", "Par contre l mo9arana w tana9od.", "Par contre for contrast."],
    ["puisque", "parce que (raison connue)", "puisque", "hit / bima anna", "since / because (known reason)", "Raison déjà connue par l'autre.", "neutre", "Puisque tu es là, aide-moi."],
    ["grace-a", "grâce à (cause positive)", "grâce à", "b fadl", "thanks to", "Cause positive, bonne raison.", "neutre", "Grâce à Linkee, je mange bien."],
    ["a-cause-de", "à cause de (cause négative)", "à cause de", "b sabab (négatif)", "because of (negative)", "Cause négative, problème.", "neutre", "En retard à cause du RER."],
    ["pourtant", "malgré ça, mais", "pourtant", "wakha hakdak / ma3a dalik", "yet / however", "Opposition forte : malgré ça.", "neutre", "Il est fatigué, pourtant il travaille."],
    ["cependant", "mais (écrit, formel)", "cependant", "walakin (ktaba rasmiya)", "however (formal/written)", "« Mais » formel, surtout à l'écrit. À reconnaître.", "neutre", "C'est cher ; cependant, c'est de bonne qualité."],
    ["en-revanche", "par contre, en échange", "en revanche", "b lmo9abil / b l3aks", "on the other hand / in return", "Opposition ou échange.", "neutre", "C'est loin, en revanche c'est calme."],
    ["au-contraire", "au contraire", "au contraire", "b l3aks tamam", "on the contrary", "L'idée inverse est vraie.", "neutre", "C'est pas cher, au contraire !"],
    ["puis", "ensuite, après", "puis", "men ba3d / thomma", "then", "Après, dans une histoire.", "neutre", "Je mange, puis je pars."],
    ["apres-ca", "après cela", "après ça", "ba3d had chi", "after that", "Après ce moment, à l'oral.", "neutre", "Après ça, je suis rentré."],
    ["en-meme-temps", "en même temps", "en même temps", "f nafs lwa9t", "at the same time", "Deux choses ensemble, ou nuance.", "neutre", "Je travaille et j'apprends, en même temps."],
    ["finalement", "à la fin, en conclusion", "finalement", "f lakher / f nihaya", "finally / in the end", "Le résultat final.", "neutre", "Finalement, j'ai accepté le travail."],
    ["au-final", "au final (oral)", "au final", "f lakher (oral)", "in the end (spoken)", "« Finalement », à l'oral.", "amis", "Au final, tout va bien."],
    ["cest-pour-ca-que", "c'est pour cela que", "c'est pour ça que", "3la had chi / b sabab had chi", "that's why", "Pour expliquer le résultat.", "neutre", "C'est pour ça que je suis en retard."],
  ]),
  ...oral("quantite", [
    ["grave", "très / vraiment (intensité)", "grave", "bzaf / b ssah", "very / seriously (intensifier)", "Très, vraiment, entre jeunes : grave bien.", "amis", "C'est grave bien, ce travail !", "Grave bien = zwin bzaf. Ghir m3a shab.", "Grave bien = really good. Only with friends."],
    ["vachement", "très, beaucoup (familier)", "vachement", "bzaf (familier)", "really / a lot (familiar)", "Très, beaucoup, familier.", "amis", "Il est vachement sympa."],
    ["hyper", "très, super (intensité)", "hyper", "bzaf / hyper", "super / really (intensifier)", "Très, avant un adjectif : hyper content.", "amis", "Je suis hyper content aujourd'hui."],
    ["mega", "très grand, très fort", "méga", "kbir bzaf / méga", "mega / huge", "Très grand ou très fort.", "amis", "C'est un méga problème."],
    ["trop", "très (positif, oral) / excessif", "trop", "bzaf / kter mn lazem", "too / so (spoken positive)", "« Trop bien » = très bien, à l'oral. Aussi : excessif.", "amis", "C'est trop bon, ce plat !"],
    ["super", "très bien, excellent", "super", "super / zwin bzaf", "great / super", "Très bien, excellent.", "neutre", "Super, merci beaucoup !"],
    ["ultra", "extrêmement", "ultra", "bzaf bzaf / ultra", "ultra / extremely", "Extrêmement, très très.", "amis", "C'est ultra cher à Paris."],
    ["plein-de", "beaucoup de", "plein de", "bzaf dyal", "lots of / plenty of", "Beaucoup de choses ou de gens.", "neutre", "Y a plein de monde au marché."],
    ["un-peu", "un peu", "un peu", "chwiya", "a little", "Petite quantité.", "neutre", "Je parle un peu français."],
    ["pas-mal-de", "assez beaucoup de", "pas mal de", "bzaf chwiya dyal", "quite a lot of", "Assez beaucoup.", "neutre", "Y a pas mal de travail aujourd'hui."],
    ["assez", "suffisamment / plutôt", "assez", "kafi / chwiya bzaf", "enough / quite", "Suffisant, ou plutôt.", "neutre", "C'est assez pour aujourd'hui."],
    ["presque", "presque, pas tout à fait", "presque", "9rib / presque", "almost", "Pas tout à fait, mais proche.", "neutre", "J'ai presque fini."],
    ["environ", "à peu près (nombre)", "environ", "ta9riban", "about / approximately", "Nombre à peu près.", "neutre", "Environ vingt minutes de RER."],
    ["a-peu-pres", "à peu près", "à peu près", "ta9riban / b ta9rib", "roughly / about", "Pas exact, proche.", "neutre", "Ça coûte à peu près dix euros."],
    ["dans-les", "environ (prix, âge)", "dans les", "f hodoud / ta9riban (taman)", "around (price, age)", "Environ, pour un prix ou un âge.", "amis", "Ça coûte dans les vingt euros."],
    ["une-vingtaine", "environ vingt", "une vingtaine", "chi 3chrin ta9riban", "about twenty", "Environ vingt personnes ou choses.", "neutre", "Une vingtaine de personnes à la distribution."],
    ["la-moitie", "la moitié", "la moitié", "noss", "half", "Une part sur deux.", "neutre", "La moitié du loyer, c'est pour moi."],
    ["au-moins", "au minimum", "au moins", "3la la9al", "at least", "Le minimum, pas moins.", "neutre", "Au moins deux heures de travail."],
    ["au-plus", "au maximum", "au plus", "3la lakter / maximum", "at most", "Le maximum, pas plus.", "neutre", "Au plus, ça prend dix minutes."],
    ["a-fond", "complètement, avec énergie", "à fond", "b l9owwa / kamel", "fully / all-out", "Complètement, avec toute l'énergie.", "amis", "Je travaille à fond cette semaine."],
  ]),
  ...oral("temps", [
    ["aprem", "l'après-midi", "l'aprèm", "l3chiya / ba3d dohr", "afternoon (short)", "L'après-midi, en court.", "amis", "On se voit cet aprèm ?", "Aprèm = après-midi f l'oral.", "Aprèm = afternoon in speech."],
    ["a-plus", "à plus tard", "à plus", "nchoufek men ba3d", "see you later", "À plus tard, entre amis.", "amis", "À plus, bonne soirée !", "À plus tard kat9sar l à plus m3a shab.", "À plus tard shortens to à plus with friends."],
    ["tout-a-lheure", "dans peu de temps / il y a peu de temps", "tout à l'heure", "daba chwiya / 9bel chwiya", "in a little while / a little while ago", "Bientôt, ou il y a peu de temps, selon le contexte.", "neutre", "Je t'appelle tout à l'heure."],
    ["a-tout", "à tout à l'heure (court)", "à tout'", "nchoufek daba chwiya (9sar)", "see you in a bit (short)", "« À tout à l'heure », en très court.", "amis", "À tout', je reviens !"],
    ["a-demain", "à demain", "à demain", "nchoufek ghdda", "see you tomorrow", "Au revoir, on se voit demain.", "neutre", "À demain, bonne nuit !"],
    ["a-ce-soir", "à ce soir", "à ce soir", "nchoufek had lila", "see you tonight", "On se voit ce soir.", "neutre", "À ce soir, au restaurant."],
    ["ce-matin", "ce matin", "ce matin", "had ssbah", "this morning", "Le matin d'aujourd'hui.", "neutre", "Ce matin, j'ai envoyé mon CV."],
    ["hier-soir", "hier soir", "hier soir", "lbareh f lila", "last night / yesterday evening", "Le soir d'hier.", "neutre", "Hier soir, le recruteur m'a appelé."],
    ["demain-matin", "demain matin", "demain matin", "ghdda ssbah", "tomorrow morning", "Le matin de demain.", "neutre", "Demain matin, je commence à six heures."],
    ["semaine-prochaine", "la semaine prochaine", "la semaine prochaine", "simana jaya", "next week", "La semaine qui vient.", "neutre", "La semaine prochaine, j'ai un entretien."],
    ["semaine-derniere", "la semaine dernière", "la semaine dernière", "simana li fatet", "last week", "La semaine passée.", "neutre", "La semaine dernière, j'ai travaillé à l'hôtel."],
    ["en-ce-moment", "maintenant, ces jours-ci", "en ce moment", "daba / had lyam", "right now / these days", "Maintenant, dans cette période.", "neutre", "En ce moment, je cherche du travail."],
    ["pour-le-moment", "pour l'instant", "pour le moment", "l daba / mo2a9atan", "for now / for the moment", "Pour l'instant, ça peut changer.", "neutre", "Pour le moment, ça va."],
    ["tout-de-suite", "immédiatement", "tout de suite", "daba nichan / f lhal", "right away", "Maintenant, sans attendre.", "neutre", "Je viens tout de suite !"],
    ["y-a-cinq-minutes", "il y a cinq minutes", "y a cinq minutes", "had chi khamsa d9aye9", "five minutes ago (spoken)", "Il y a cinq minutes, à l'oral.", "amis", "Il est parti y a cinq minutes."],
    ["ca-fait-cinq-minutes", "cela fait cinq minutes que", "ça fait cinq minutes", "had chi khamsa d9aye9 w ana...", "it's been five minutes", "Durée depuis le début jusqu'à maintenant.", "neutre", "Ça fait cinq minutes que j'attends."],
    ["bientot", "bientôt, dans peu de temps", "bientôt", "9rib / b 9rib", "soon", "Dans peu de temps.", "neutre", "À bientôt, j'espère !"],
    ["de-bonne-heure", "tôt le matin", "de bonne heure", "bkri / ssbah bkri", "early (in the morning)", "Tôt, le matin.", "neutre", "Je me lève de bonne heure."],
    ["en-retard", "en retard", "en retard", "m3attel", "late", "Après l'heure prévue.", "neutre", "Désolé, je suis en retard."],
    ["en-avance", "en avance", "en avance", "jay bkri / 9bel lwa9t", "early / ahead of time", "Avant l'heure prévue.", "neutre", "Je suis en avance aujourd'hui."],
    ["de-temps-en-temps", "parfois, de temps en temps", "de temps en temps", "chi merrat / mn wa9t l wa9t", "from time to time", "Parfois, pas souvent.", "neutre", "De temps en temps, je vais au marché."],
  ]),
];

/* ---------------- chunks ---------------- */

export const chunks: Chunk[] = [
  ...chunk("salutations", [
    ["chunk-40", "Bonjour, comment allez-vous ?", "salam, kif dayr? (b ihtiram)", "Hello, how are you? (polite)", "Pour saluer poliment, avec « vous »."],
    ["chunk-44", "Bonne journée !", "nharek mzyan!", "Have a good day!", "Pour souhaiter une bonne journée en partant."],
    ["chunk-46", "À bientôt !", "nchoufek 9rib!", "See you soon!", "Au revoir, on se revoit bientôt."],
    ["salut-ca-va", "Salut, ça va ?", "salam, labas?", "Hi, how are you?", "Salutation simple entre amis ou collègues."],
    ["bonsoir-ca-va", "Bonsoir, ça va bien ?", "msa lkhir, labas?", "Good evening, are you well?", "Le soir, pour saluer poliment."],
    ["coucou", "Coucou !", "coucou! (salam m3a shab)", "Hi! (friendly)", "Salutation très amicale, entre proches."],
    ["salut-tu-vas-bien", "Salut, tu vas bien ?", "salam, kif dayr?", "Hi, are you doing well?", "Entre amis, avec « tu »."],
    ["bonne-soiree", "Bonne soirée !", "lila sa3ida!", "Have a good evening!", "En partant, le soir."],
    ["bon-week-end", "Bon week-end !", "week-end mzyan!", "Have a good weekend!", "Le vendredi, avant le week-end."],
  ]),
  ...chunk("presentation", [
    ["chunk-38", "Je parle un peu français.", "kanhder chouia b lfrancais", "I speak a little French.", "Pour dire son niveau de français, sans honte."],
    ["chunk-45", "Enchanté !", "mtcharfin!", "Nice to meet you!", "Quand on rencontre quelqu'un de nouveau."],
    ["chunk-50", "J'habite à Paris.", "saken f Paris", "I live in Paris.", "Pour dire où on habite."],
    ["chunk-55", "Tu habites où ?", "fin saken?", "Where do you live?", "Question entre amis : où est ta maison ?"],
    ["je-m-appelle", "Je m'appelle Adam.", "smiti Adam", "My name is Adam.", "Pour dire son prénom."],
    ["je-viens-du-maroc", "Je viens du Maroc.", "ana mn lMaghrib", "I come from Morocco.", "Pour dire son pays d'origine."],
    ["habite-paris-depuis-peu", "J'habite à Paris depuis peu.", "saken f Paris mn 9rib", "I've been living in Paris for a short time.", "On habite ici depuis peu de temps."],
    ["parle-darija-francais", "Je parle darija et un peu français.", "kanhder darija w chwiya français", "I speak Darija and a little French.", "Pour expliquer ses langues."],
    ["cherche-travail-restauration", "Je cherche du travail en restauration.", "kan9elleb 3la khedma f restauration", "I'm looking for work in catering/restaurants.", "Pour dire le travail qu'on cherche."],
    ["enchante-rencontrer", "Enchanté de vous rencontrer.", "mtcharfin b ma3riftkom", "Pleased to meet you. (polite)", "Forme polie, avec « vous », en entretien par exemple."],
  ]),
  ...chunk("demander", [
    ["chunk-02", "Vous pouvez m'aider ?", "wach ymken t3awenni? (b ihtiram)", "Can you help me? (polite)", "Demande d'aide polie, avec « vous »."],
    ["chunk-30", "Excusez-moi de vous déranger.", "smah liya 3la liz3aj", "Sorry to bother you.", "Phrase très polie avant une demande."],
    ["chunk-32", "Ça veut dire quoi ?", "chnou kay3ni had chi?", "What does that mean?", "Pour demander le sens d'un mot."],
    ["chunk-33", "Je comprends pas.", "ma fhemtch", "I don't understand.", "À dire sans peur quand on ne comprend pas."],
    ["chunk-34", "Plus lentement, s'il te plaît.", "b chwiya kter, 3afak", "More slowly, please.", "Pour demander de parler lentement, entre amis."],
    ["chunk-36", "Comment on dit ça en français ?", "kifach kangolou had chi b lfrancais?", "How do you say that in French?", "Pour apprendre un mot nouveau."],
    ["chunk-37", "C'est-à-dire ?", "ya3ni chnou?", "Meaning? / That is to say?", "Pour demander une explication plus simple."],
    ["chunk-39", "Vous pouvez écrire le mot ?", "wach ymken tkteb lkelma?", "Can you write the word?", "Écrire le mot aide à comprendre et mémoriser."],
    ["chunk-43", "S'il vous plaît, merci.", "3afak, choukran", "Please, thank you.", "Les deux mots magiques de la politesse."],
    ["poser-question", "Est-ce que je peux poser une question ?", "wach ymken nsawwel soual?", "Can I ask a question?", "Phrase polie avant une question, au travail ou en cours."],
    ["expliquer-svp", "Vous pouvez m'expliquer, s'il vous plaît ?", "wach ymken tcherrah liya, 3afak?", "Can you explain to me, please?", "Pour demander une explication claire."],
  ]),
  ...chunk("telephone", [
    ["chunk-01", "Tu peux répéter ?", "wach ymken t3awed?", "Can you repeat?", "Quand on n'a pas bien entendu."],
    ["chunk-28", "Pardon, je n'ai pas entendu.", "smah liya, ma sma3tch", "Sorry, I didn't hear.", "Excuse polie au téléphone ou en personne."],
    ["chunk-35", "Tu peux répéter plus lentement ?", "wach ymken t3awed b chwiya?", "Can you repeat more slowly?", "Pour entendre mieux, mot par mot."],
    ["chunk-56", "Je te rappelle plus tard.", "ghadi n3awed n3iyet lik men ba3d", "I'll call you back later.", "On rappelle la personne plus tard."],
    ["allo-c-est-adam", "Allô, bonjour, c'est Adam.", "allo, salam, ana Adam", "Hello, this is Adam.", "Pour commencer un appel et dire qui on est."],
    ["appelle-pour-travail", "Je vous appelle pour le travail.", "kan3iyet lik 3la lkhedma", "I'm calling you about the job.", "Pour dire la raison de l'appel, poliment."],
    ["rappeler-svp", "Vous pouvez me rappeler, s'il vous plaît ?", "wach ymken t3awed t3iyet liya, 3afak?", "Can you call me back, please?", "Demande polie de rappel."],
    ["pas-bien-entendu", "Je n'ai pas bien entendu.", "ma sma3tch mzyan", "I didn't hear well.", "Pour demander de répéter, sans honte."],
    ["quelle-heure-appeler", "À quelle heure je peux vous appeler ?", "m3a chhal ymken n3iyet lik?", "At what time can I call you?", "Pour choisir un bon moment pour appeler."],
  ]),
  ...chunk("travail", [
    ["chunk-26", "Désolé pour le retard.", "smah liya 3la taekhir", "Sorry for the delay.", "Excuse polie pour un retard au travail."],
    ["chunk-29", "Je suis désolé, c'est ma faute.", "ana asif, lghalat dyali", "I'm sorry, it's my fault.", "Reconnaître son erreur, honnêtement."],
    ["chunk-49", "Je cherche du travail.", "kan9elleb 3la khedma", "I'm looking for work.", "Phrase de base pour chercher un emploi."],
    ["disponible-tout-de-suite", "Je suis disponible tout de suite.", "ana disponible daba nichan", "I'm available right away.", "On peut commencer maintenant."],
    ["travailler-week-end", "Je peux travailler le week-end.", "n9der nkhdem f week-end", "I can work on weekends.", "Utile en restauration, hôtel et nettoyage."],
    ["commence-demain-heure", "À quelle heure je commence demain ?", "m3a chhal ghadi nbda ghdda?", "What time do I start tomorrow?", "Question importante pour le planning."],
    ["produits-nettoyage", "Où sont les produits de nettoyage ?", "fin kaynin produits dyal nettoyage?", "Where are the cleaning products?", "Question pratique au travail de nettoyage."],
    ["fini-peux-partir", "J'ai fini, je peux partir ?", "salit, wach ymken nmchi?", "I've finished, can I leave?", "Demande polie en fin de service."],
    ["chef-parler", "Chef, je peux vous parler ?", "chef, wach ymken nhder m3ak?", "Boss, can I talk to you?", "Pour parler au chef en privé, poliment."],
    ["retard-rer", "Je suis en retard à cause du RER.", "ana m3attel b sabab RER", "I'm late because of the RER.", "Explication honnête d'un retard."],
  ]),
  ...chunk("entretien", [
    ["viens-pour-entretien", "Bonjour, je viens pour l'entretien.", "salam, jit l entretien", "Hello, I'm here for the interview.", "Première phrase à l'arrivée, avec le sourire."],
    ["voici-mon-cv", "Voici mon CV.", "hahouma CV dyali", "Here is my CV.", "Pour donner son CV au recruteur."],
    ["experience-restauration", "J'ai de l'expérience en restauration.", "3ndi expérience f restauration", "I have experience in catering.", "Dire son expérience de travail."],
    ["serieux-ponctuel", "Je suis sérieux et ponctuel.", "ana sérieux w kanji f lwa9t", "I'm serious and punctual.", "Deux qualités très importantes pour un patron."],
    ["commencer-lundi", "Je peux commencer lundi.", "n9der nbda nhar tnin", "I can start on Monday.", "Dire quand on peut commencer."],
    ["quels-horaires", "Quels sont les horaires ?", "chnou homma les horaires?", "What are the working hours?", "Question normale et polie en entretien."],
    ["contrat-heures", "C'est un contrat de combien d'heures ?", "contrat dyal chhal sa3a?", "How many hours is the contract?", "Pour comprendre le contrat avant de signer."],
    ["inscrit-agence-interim", "Je suis inscrit à l'agence d'intérim.", "ana msajjel f agence d'intérim", "I'm registered with the temp agency.", "Dire qu'on passe par une agence d'intérim."],
    ["merci-votre-temps", "Merci pour votre temps.", "choukran 3la wa9tek", "Thank you for your time.", "Phrase polie à la fin de l'entretien."],
    ["reponse-quand", "Quand est-ce que vous me donnez une réponse ?", "imta ghadi t3tiwni jawab?", "When will you give me an answer?", "Pour savoir quand on aura la réponse."],
  ]),
  ...chunk("banque", [
    ["chunk-27", "Excusez-moi, je me suis trompé.", "smah liya, ghlatt", "Excuse me, I made a mistake.", "Excuse polie quand on fait une erreur."],
    ["ouvrir-compte", "Je voudrais ouvrir un compte.", "bghit nhell compte", "I would like to open an account.", "Demande de base à la banque."],
    ["virement-bloque", "Mon virement est bloqué.", "virement dyali bloqué", "My bank transfer is blocked.", "Pour expliquer le problème clairement."],
    ["virement-pas-arrive", "Pourquoi mon virement n'est pas arrivé ?", "3lach virement dyali ma wselch?", "Why hasn't my transfer arrived?", "Question polie sur un virement en retard."],
    ["faut-rib", "Il me faut un RIB, s'il vous plaît.", "khassni RIB, 3afak", "I need a RIB (bank details), please.", "Le RIB est demandé pour le travail et le logement."],
    ["papiers-apporter", "Quels papiers il faut apporter ?", "chnou les papiers li khass njib?", "What papers do I need to bring?", "Question utile avant un rendez-vous officiel."],
    ["pas-recu-carte", "Je n'ai pas reçu ma carte.", "ma wseltnich la carte dyali", "I haven't received my card.", "Pour signaler une carte non reçue."],
    ["prendre-rendez-vous-banque", "Je voudrais prendre rendez-vous.", "bghit nakhoud rendez-vous", "I would like to make an appointment.", "Demande polie de rendez-vous."],
    ["verifier-compte", "Vous pouvez vérifier mon compte ?", "wach ymken tchouf compte dyali?", "Can you check my account?", "Pour demander une vérification à la banque."],
  ]),
  ...chunk("logement", [
    ["loyer-combien", "Le loyer est de combien ?", "chhal loyer?", "How much is the rent?", "Première question pour un logement."],
    ["charges-comprises", "Les charges sont comprises ?", "wach charges dakhline?", "Are charges included?", "Pour savoir le prix total chaque mois."],
    ["probleme-eau-chaude", "Il y a un problème avec l'eau chaude.", "kayn mochkil m3a lma skhoun", "There's a problem with the hot water.", "Signaler un problème au propriétaire."],
    ["chauffage-marche-pas", "Le chauffage ne marche pas.", "chauffage ma khdamch", "The heating doesn't work.", "Problème important en hiver."],
    ["visiter-quand", "Quand est-ce que je peux visiter ?", "imta ymken nzour logement?", "When can I visit?", "Pour visiter un logement avant de décider."],
    ["quittance-loyer", "Je peux avoir la quittance de loyer ?", "wach ymken nakhoud quittance dyal loyer?", "Can I have the rent receipt?", "La quittance prouve qu'on a payé le loyer."],
    ["proprietaire-passer", "Le propriétaire peut passer quand ?", "imta ymken yji propriétaire?", "When can the landlord come by?", "Pour organiser une visite du propriétaire."],
    ["fenetre-cassee", "La fenêtre est cassée.", "cherjem mkesser", "The window is broken.", "Signaler une casse dans le logement."],
    ["paie-loyer-cinq", "Je paie le loyer le cinq du mois.", "kankhalles loyer nhar khamsa f chhar", "I pay the rent on the fifth of the month.", "Dire le jour du paiement du loyer."],
  ]),
  ...chunk("transport", [
    ["chunk-06", "Je cherche la gare.", "kan9elleb 3la la gare", "I'm looking for the station.", "Pour demander son chemin vers la gare."],
    ["chunk-47", "Je suis perdu.", "ana telfan / daye3", "I'm lost.", "À dire pour demander de l'aide."],
    ["quel-rer-gare-du-nord", "Pour aller à Gare du Nord, c'est quel RER ?", "bach nmchi l Gare du Nord, anahou RER?", "To go to Gare du Nord, which RER is it?", "Question utile dans le RER."],
    ["rer-en-retard", "Le RER est en retard.", "RER m3attel", "The RER is late.", "Phrase très utile à Paris, hélas."],
    ["changer-ou", "Je dois changer où ?", "fin khassni nbdel?", "Where do I need to change?", "Pour les correspondances dans le métro ou le RER."],
    ["bonne-direction-paris", "C'est la bonne direction pour Paris ?", "wach hadi direction dyal Paris?", "Is this the right direction for Paris?", "Vérifier avant de monter dans le train."],
    ["ticket-paris", "Un ticket pour Paris, s'il vous plaît.", "ticket l Paris, 3afak", "A ticket to Paris, please.", "Au guichet ou au distributeur avec aide."],
    ["pass-navigo-marche-pas", "Mon pass Navigo ne marche pas.", "pass Navigo dyali ma khdamch", "My Navigo pass doesn't work.", "Problème fréquent aux portiques."],
    ["sortie-par-ou", "Pardon, la sortie, c'est par où ?", "smah liya, fin kayna la sortie?", "Excuse me, which way is the exit?", "Pour trouver la sortie de la gare."],
  ]),
  ...chunk("courses", [
    ["chunk-04", "C'est combien ?", "chhal taman?", "How much is it?", "Question de base pour le prix."],
    ["chunk-07", "Vous avez du pain ?", "wach 3ndkom lkhoubz?", "Do you have bread?", "Demander un produit dans un magasin."],
    ["chunk-23", "C'est trop cher pour moi.", "ghali bzaf 3liya", "It's too expensive for me.", "Dire poliment que le prix est trop haut."],
    ["chunk-53", "Je vais au marché.", "ghadi l souk", "I'm going to the market.", "Dire où on va faire les courses."],
    ["combien-kilo", "C'est combien le kilo ?", "chhal kilo?", "How much is it per kilo?", "Au marché, pour les fruits et légumes."],
    ["kilo-tomates", "Je voudrais un kilo de tomates.", "bghit kilo dyal maticha", "I would like a kilo of tomatoes.", "Demande précise au marché."],
    ["vous-avez-oeufs", "Vous avez des œufs ?", "wach 3ndkom lbid?", "Do you have eggs?", "Demander un produit précis."],
    ["baisser-prix", "C'est trop cher, vous pouvez baisser le prix ?", "ghali bzaf, wach ymken tn9es taman?", "It's too expensive, can you lower the price?", "Négocier poliment au marché, avec le sourire."],
    ["paie-par-carte", "Je paie par carte.", "ghadi nkhalles b la carte", "I'll pay by card.", "À la caisse, pour payer."],
  ]),
  ...chunk("restaurant", [
    ["chunk-03", "Je voudrais un café, s'il vous plaît.", "bghit 9ahwa, 3afak", "I would like a coffee, please.", "Commande polie au café."],
    ["chunk-05", "Où sont les toilettes ?", "fin kaynin les toilettes?", "Where are the toilets?", "Question utile partout."],
    ["chunk-21", "Non merci, ça va.", "la choukran, safi", "No thanks, I'm fine.", "Refuser poliment au restaurant ou ailleurs."],
    ["table-pour-deux", "Une table pour deux, s'il vous plaît.", "table l jouj, 3afak", "A table for two, please.", "À l'entrée du restaurant."],
    ["menu-svp", "Le menu, s'il vous plaît.", "menu, 3afak", "The menu, please.", "Pour voir les plats et les prix."],
    ["plat-du-jour", "Je voudrais le plat du jour.", "bghit plat dyal lyoum", "I would like today's special.", "Souvent le plat le moins cher et frais."],
    ["sans-piment", "Sans piment, s'il vous plaît.", "bla har, 3afak", "Without chili/spice, please.", "Pour éviter le piment fort."],
    ["addition-svp", "L'addition, s'il vous plaît.", "l'addition, 3afak", "The bill, please.", "Pour demander à payer."],
    ["tres-bon-merci", "C'était très bon, merci.", "kan zwin bzaf, choukran", "It was very good, thank you.", "Compliment poli après le repas."],
  ]),
  ...chunk("sante", [
    ["mal-tete", "J'ai mal à la tête.", "kayderni rassi", "I have a headache.", "Dire où on a mal, chez le médecin."],
    ["fievre-depuis-hier", "J'ai de la fièvre depuis hier.", "3ndi skhouniya mn lbareh", "I've had a fever since yesterday.", "Préciser depuis quand on est malade."],
    ["rendez-vous-medecin", "Je voudrais un rendez-vous chez le médecin.", "bghit rendez-vous 3nd tbib", "I would like an appointment with the doctor.", "Au téléphone ou au cabinet."],
    ["quelque-chose-toux", "Je cherche quelque chose pour la toux.", "kan9elleb 3la chi haja l lkohba", "I'm looking for something for a cough.", "À la pharmacie, expliquer le problème."],
    ["allergique-a", "Je suis allergique à certains médicaments.", "3ndi hassassiya l ba3d dwiyat", "I'm allergic to some medicines.", "Information importante pour le médecin."],
    ["medicament-combien-fois", "Je dois prendre ce médicament combien de fois ?", "chhal merra khass nakhoud had dwa?", "How many times should I take this medicine?", "Question de sécurité à la pharmacie."],
    ["mal-dos-travail", "J'ai mal au dos à cause du travail.", "kayderni dahri b sabab lkhedma", "My back hurts because of work.", "Expliquer la cause de la douleur."],
    ["voici-ordonnance", "Voici mon ordonnance.", "hahi ordonnance dyali", "Here is my prescription.", "À donner au pharmacien."],
    ["sens-pas-bien", "Je me sens pas bien.", "ma kan7essch b rassi mzyan", "I don't feel well.", "Phrase simple et très utile, à l'oral sans « ne »."],
  ]),
  ...chunk("urgence", [
    ["chunk-48", "J'ai un problème.", "3ndi mochkil", "I have a problem.", "Phrase de base pour demander de l'aide."],
    ["au-secours", "Au secours !", "3awnouni! au secours!", "Help!", "Cri d'urgence, seulement en vrai danger."],
    ["appelez-pompiers", "Appelez les pompiers, s'il vous plaît.", "3iyto l pompiers, 3afak", "Call the fire brigade, please.", "En cas d'incendie ou d'accident grave."],
    ["il-y-a-accident", "Il y a un accident.", "kayn accident", "There's been an accident.", "Pour alerter les secours."],
    ["je-suis-blesse", "Je suis blessé.", "ana mjrouh", "I'm injured.", "Dire qu'on est blessé, aux secours."],
    ["vole-telephone", "On m'a volé mon téléphone.", "tsre9 liya téléphone dyali", "My phone was stolen.", "À dire à la police ou à un agent."],
    ["perdu-aider", "Je suis perdu, vous pouvez m'aider ?", "ana telfan, wach ymken t3awenni?", "I'm lost, can you help me?", "Demande d'aide polie quand on est perdu."],
    ["c-est-urgent", "C'est urgent.", "had chi urgent / darouri daba", "It's urgent.", "Pour montrer que ça ne peut pas attendre."],
    ["hopital-proche", "Où est l'hôpital le plus proche ?", "fin kayn a9reb hôpital?", "Where is the nearest hospital?", "Question d'urgence importante."],
  ]),
  ...chunk("rendez-vous", [
    ["chunk-08", "On se retrouve où ?", "fin ghadi ntla9aw?", "Where shall we meet?", "Choisir le lieu du rendez-vous."],
    ["chunk-09", "À quelle heure ?", "m3a chhal?", "At what time?", "Choisir l'heure, question courte."],
    ["chunk-11", "Ça marche pour moi.", "wakha, mnasbni", "That works for me.", "Accepter un horaire proposé."],
    ["chunk-13", "D'accord, à demain.", "wakha, nchoufek ghdda", "Okay, see you tomorrow.", "Confirmer et dire au revoir."],
    ["chunk-15", "Ça me va.", "wakha, ana mwafe9", "That suits me.", "Accepter simplement."],
    ["chunk-25", "Pardon, je suis en retard.", "smah liya, ana m3attel", "Sorry, I'm late.", "Excuse en arrivant en retard."],
    ["voit-quelle-heure", "On se voit à quelle heure ?", "m3a chhal ghadi ntchoufou?", "What time shall we meet?", "Question entre amis ou collègues."],
    ["confirme-rendez-vous", "Je confirme le rendez-vous de demain.", "kan2akked rendez-vous dyal ghdda", "I confirm tomorrow's appointment.", "Phrase polie, au téléphone ou par message."],
    ["deplacer-rendez-vous", "Je peux déplacer le rendez-vous ?", "wach ymken nbdel rendez-vous?", "Can I move the appointment?", "Demander un autre jour ou une autre heure."],
  ]),
  ...chunk("refuser", [
    ["chunk-18", "Désolé, je peux pas.", "smah liya, ma n9derch", "Sorry, I can't.", "Refus simple et honnête, à l'oral."],
    ["chunk-19", "Je suis occupé aujourd'hui.", "ana mchghoul lyoum", "I'm busy today.", "Expliquer pourquoi on ne peut pas."],
    ["chunk-20", "Peut-être une autre fois.", "ymken merra okhra", "Maybe another time.", "Refus doux, porte ouverte."],
    ["chunk-22", "Je préfère rester à la maison.", "kanfaddel nb9a f ddar", "I prefer to stay home.", "Dire sa préférence calmement."],
    ["chunk-24", "Je ne suis pas disponible.", "ma ana disponiblech", "I'm not available.", "Refus poli, aussi pour le travail."],
    ["merci-mais-ce-soir", "Merci, mais je ne peux pas ce soir.", "choukran, walakin ma n9derch had lila", "Thanks, but I can't tonight.", "Refuser une invitation avec merci."],
    ["desole-travaille-tot", "Je suis désolé, je travaille demain tôt.", "smah liya, ghadi nkhdem ghdda bkri", "Sorry, I work early tomorrow.", "Bonne raison, facile à comprendre."],
    ["pas-cette-fois", "Pas cette fois, merci.", "machi had lmerra, choukran", "Not this time, thanks.", "Refus court et poli."],
    ["dire-non-moment", "Je préfère dire non pour le moment.", "kanfaddel ngol la l daba", "I prefer to say no for now.", "Refus clair mais respectueux."],
  ]),
  ...chunk("remercier", [
    ["chunk-12", "Avec plaisir !", "b kol farah!", "With pleasure!", "Réponse joyeuse à un merci ou une invitation."],
    ["chunk-41", "Merci beaucoup !", "choukran bzaf!", "Thank you very much!", "Le merci le plus utile."],
    ["chunk-42", "De rien, avec plaisir.", "bla jmil, b kol farah", "You're welcome, with pleasure.", "Réponse polie à « merci »."],
    ["merci-votre-aide", "Merci pour votre aide.", "choukran 3la mosa3ada dyalek", "Thank you for your help.", "Remercier après une aide, poliment."],
    ["tres-gentil-merci", "C'est très gentil, merci.", "had chi latif bzaf, choukran", "That's very kind, thank you.", "Compliment et merci ensemble."],
    ["merci-appele", "Merci de m'avoir appelé.", "choukran hit 3iyet-ti liya", "Thank you for calling me.", "Après un appel d'un recruteur par exemple."],
    ["remercie-repas", "Je vous remercie pour le repas.", "kanchokrek 3la lmakla", "Thank you for the meal. (polite)", "Merci poli après un repas offert."],
    ["merci-fait-plaisir", "Merci, ça me fait plaisir.", "choukran, farrahtini", "Thanks, that makes me happy.", "Merci chaleureux entre amis."],
    ["mille-mercis", "Mille mercis !", "alf choukran!", "Thanks a million!", "Merci très fort, avec le sourire."],
  ]),
  ...chunk("amis", [
    ["chunk-10", "Tu peux m'envoyer l'adresse ?", "wach ymken tsifet liya l'adresse?", "Can you send me the address?", "Demande pratique entre amis."],
    ["chunk-14", "Oui, volontiers.", "ah, b kol farah", "Yes, gladly.", "Accepter avec plaisir."],
    ["chunk-16", "Bien sûr !", "b tabi3at lhal!", "Of course!", "Oui évident et amical."],
    ["chunk-17", "On y va !", "yallah nmchiw!", "Let's go!", "Pour partir ensemble, avec énergie."],
    ["chunk-31", "Pardon, je passais par là.", "smah liya, kent dayz mn hna", "Sorry, I was just passing by.", "Excuse légère, par exemple en bousculant."],
    ["chunk-54", "On mange ensemble ?", "wach naklou bjoujna?", "Shall we eat together?", "Invitation simple entre amis."],
    ["viens-chez-moi", "Tu viens chez moi ce soir ?", "wach ghadi tji 3ndi had lila?", "Are you coming to my place tonight?", "Invitation à la maison."],
    ["cafe-demain", "On prend un café demain ?", "wach nakhdou 9ahwa ghdda?", "Shall we have coffee tomorrow?", "Invitation simple et fréquente."],
    ["ca-te-dit-resto", "Ça te dit un resto samedi ?", "wach bghiti resto nhar sebt?", "Fancy a restaurant on Saturday?", "« Ça te dit ? » = tu as envie ?"],
    ["envoie-message-soir", "Je t'envoie un message ce soir.", "ghadi nsifet lik message had lila", "I'll send you a message tonight.", "Promesse simple entre amis."],
  ]),
  ...chunk("sentiments", [
    ["chunk-51", "Je suis fatigué aujourd'hui.", "ana 3yan lyoum", "I'm tired today.", "Dire sa fatigue simplement."],
    ["chunk-52", "Il fait froid aujourd'hui.", "lbard lyoum", "It's cold today.", "Parler du temps, début de conversation."],
    ["content-aujourd-hui", "Je suis content aujourd'hui.", "ana farhan lyoum", "I'm happy today.", "Dire une émotion positive."],
    ["un-peu-stresse", "Je suis un peu stressé.", "ana stressé chwiya", "I'm a bit stressed.", "Avant un entretien par exemple."],
    ["rend-triste", "Ça me rend triste.", "had chi kayhazzanni", "That makes me sad.", "Dire une tristesse calmement."],
    ["fier-de-moi", "Je suis fier de moi.", "ana fakhor b rassi", "I'm proud of myself.", "Après un effort ou une réussite."],
    ["peur-me-tromper", "J'ai peur de me tromper.", "khayf nghellet", "I'm afraid of making a mistake.", "Phrase honnête pour apprendre sans honte."],
    ["seul-parfois", "Je me sens seul parfois.", "kan7ess b lwahda chi merrat", "I feel lonely sometimes.", "Dire un sentiment difficile, à un proche."],
    ["soulage-va-mieux", "Je suis soulagé, ça va mieux.", "ana mrtah, wlla ahsan", "I'm relieved, it's better now.", "Après un problème résolu."],
  ]),
  ...chunk("opinions", [
    ["a-mon-avis-bonne-idee", "À mon avis, c'est une bonne idée.", "f rayi, hadi fikra zwina", "In my opinion, it's a good idea.", "Donner son avis poliment."],
    ["pense-trop-cher", "Je pense que c'est trop cher.", "kanfekker bli ghali bzaf", "I think it's too expensive.", "Avis simple avec « je pense que »."],
    ["paris-belle-chere", "Pour moi, Paris est belle mais chère.", "b nessba liya, Paris zwina walakin ghalia", "For me, Paris is beautiful but expensive.", "Avis nuancé avec « mais »."],
    ["accord-avec-toi", "Je suis d'accord avec toi.", "ana mtafe9 m3ak", "I agree with you.", "Dire son accord entre amis."],
    ["pas-accord-opinion", "Je ne suis pas d'accord.", "ana machi mtafe9", "I don't agree.", "Désaccord clair et poli."],
    ["depend-des-jours", "Ça dépend des jours.", "kay3tamed 3la lyam", "It depends on the day.", "Réponse nuancée, très française."],
    ["important-apprendre-francais", "C'est important d'apprendre le français.", "mohim nt3allem lfrançais", "It's important to learn French.", "Avis personnel et motivant."],
    ["prefere-travailler-matin", "Je préfère travailler le matin.", "kanfaddel nkhdem f ssbah", "I prefer working in the morning.", "Dire sa préférence pour le travail."],
    ["difficile-mais-possible", "Franchement, c'est difficile mais possible.", "b saraha, s3ib walakin momkin", "Honestly, it's difficult but possible.", "Avis honnête et courageux."],
  ]),
  ...chunk("raconter", [
    ["hier-agence", "Hier, je suis allé à l'agence.", "lbareh, mchit l agence", "Yesterday, I went to the agency.", "Raconter hier, au passé composé."],
    ["envoye-cv-matin", "J'ai envoyé mon CV ce matin.", "sifett CV dyali had ssbah", "I sent my CV this morning.", "Action terminée aujourd'hui."],
    ["recruteur-appele-hier", "Le recruteur m'a appelé hier soir.", "recruteur 3iyet liya lbareh f lila", "The recruiter called me last night.", "Raconter un appel important."],
    ["demain-entretien", "Demain, je vais passer un entretien.", "ghdda, ghadi ndouz entretien", "Tomorrow, I'm going to have an interview.", "Futur proche : je vais + verbe."],
    ["semaine-derniere-hotel", "La semaine dernière, j'ai travaillé à l'hôtel.", "simana li fatet, khdemt f hôtel", "Last week, I worked at the hotel.", "Raconter un travail passé."],
    ["dabord-leve-rer", "D'abord je me lève, ensuite je prends le RER.", "lawal kanfi9, men ba3d kanakhod RER", "First I get up, then I take the RER.", "Raconter sa journée dans l'ordre."],
    ["apres-travail-rentre", "Après le travail, je rentre à la maison.", "ba3d lkhedma, kanrja3 l ddar", "After work, I go back home.", "Routine quotidienne simple."],
    ["week-end-voir-ami", "Ce week-end, je vais voir un ami.", "had week-end, ghadi nchouf sahbi", "This weekend, I'm going to see a friend.", "Projet du week-end, futur proche."],
    ["bien-passe", "Ça s'est bien passé.", "daz mzyan / kolchi daz b khir", "It went well.", "Après un entretien ou un examen."],
  ]),
  ...chunk("association", [
    ["premiere-fois-association", "Bonjour, c'est la première fois que je viens.", "salam, hadi lawla merra kanji", "Hello, it's my first time here.", "Première phrase respectueuse à l'association."],
    ["inscrit-linkee", "Je suis inscrit chez Linkee.", "ana msajjel 3nd Linkee", "I'm registered with Linkee.", "Dire son inscription à Linkee."],
    ["distribution-heure", "À quelle heure commence la distribution ?", "m3a chhal katbda distribution?", "What time does the distribution start?", "Question pratique et polie."],
    ["apporter-sac", "Il faut apporter un sac ?", "wach khass njib sac?", "Do I need to bring a bag?", "Préparer sa venue à la distribution."],
    ["merci-aide-association", "Merci beaucoup pour votre aide.", "choukran bzaf 3la mosa3ada dyalkom", "Thank you very much for your help.", "Remercier les bénévoles avec respect."],
    ["prendre-legumes-aussi", "Je peux prendre des légumes aussi ?", "wach ymken nakhoud lkhodra hta hiya?", "Can I take vegetables too?", "Demande polie pendant la distribution."],
    ["gratuit-etudiants", "C'est gratuit pour les étudiants ?", "wach gratuit l les étudiants?", "Is it free for students?", "Question sur les conditions, sans honte."],
    ["file-ou", "Où est la file, s'il vous plaît ?", "fin kayna la file, 3afak?", "Where is the queue, please?", "Pour attendre son tour dans le calme."],
    ["merci-equipe-cop1", "Merci à toute l'équipe de COP1.", "choukran l équipe kamla dyal COP1", "Thank you to the whole COP1 team.", "Merci respectueux à toute l'équipe."],
  ]),
];

export type OralQuizQuestion = {
  prompt: string;
  promptKind: "oral" | "written";
  options: string[];
  answer: string;
  explanationDarija: string;
  explanationEn: string;
};

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeForQuiz(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Quiz in both directions: oral → written and written → oral, sampled from
 * the full entry set. Entries whose written and oral forms are identical are
 * skipped, and distractors never share the entry's written or oral form (so
 * near-variants like « chais pas » / « je sais pas » can't both be correct).
 * Same-section distractors are preferred. Pass a seeded rng for tests.
 */
export function generateOralQuiz(
  count: number,
  rng: () => number = Math.random,
  source: OralEntry[] = oralEntries,
): OralQuizQuestion[] {
  const pool = (source.length >= 8 ? source : oralEntries).filter(
    (e) => normalizeForQuiz(e.written) !== normalizeForQuiz(e.oral),
  );
  const questions: OralQuizQuestion[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (questions.length < count && guard < count * 50 + 50) {
    guard++;
    const entry = pool[Math.floor(rng() * pool.length)];
    const promptKind: "oral" | "written" = rng() < 0.5 ? "oral" : "written";
    const key = `${entry.id}:${promptKind}`;
    if (seen.has(key)) continue;
    const answer = promptKind === "oral" ? entry.written : entry.oral;
    const forbidden = new Set([
      normalizeForQuiz(entry.written),
      normalizeForQuiz(entry.oral),
      normalizeForQuiz(answer),
    ]);
    const candidates = pool.filter(
      (e) =>
        e.id !== entry.id &&
        normalizeForQuiz(e.written) !== normalizeForQuiz(entry.written) &&
        normalizeForQuiz(e.oral) !== normalizeForQuiz(entry.oral),
    );
    const sameSection = shuffle(candidates.filter((e) => e.section === entry.section), rng);
    const otherSections = shuffle(candidates.filter((e) => e.section !== entry.section), rng);
    const distractors: string[] = [];
    for (const e of [...sameSection, ...otherSections]) {
      const text = promptKind === "oral" ? e.written : e.oral;
      const norm = normalizeForQuiz(text);
      if (forbidden.has(norm) || distractors.some((d) => normalizeForQuiz(d) === norm)) continue;
      distractors.push(text);
      if (distractors.length === 3) break;
    }
    if (distractors.length < 3) continue;
    seen.add(key);
    questions.push({
      prompt: promptKind === "oral" ? entry.oral : entry.written,
      promptKind,
      options: shuffle([answer, ...distractors], rng),
      answer,
      explanationDarija: entry.noteDarija,
      explanationEn: entry.noteEn,
    });
  }
  return questions;
}
