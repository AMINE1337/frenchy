// Content from the product spec (README.md in the original brief).
// Phrase families: spec §4 · Pronouns: §5 · Oral French: §6 · Programme: §8.

import type { Localized, Tense } from "../lib/types";

export interface PhraseFamily {
  id: string;
  category: string;
  meaning: Localized;
  forms: Record<Tense, string>;
}

export const CATEGORIES = [
  { id: "contact", label: { darija: "نتاصل ونتفاهم مع الناس", arabizi: "Netassel w netfahem m3a nass", en: "Contact & people" } },
  { id: "move", label: { darija: "نتحرّك وندبّر راسي", arabizi: "Netharrek w ndebber rassi", en: "Getting around" } },
  { id: "work", label: { darija: "نشري ونخدم وننظّم وقتي", arabizi: "Nechri, nekhdem w nnaddem wa9ti", en: "Shopping, work & time" } },
] as const;

const f = (
  id: string,
  category: string,
  darija: string,
  arabizi: string,
  en: string,
  present: string,
  passe: string,
  futur: string,
): PhraseFamily => ({ id, category, meaning: { darija, arabizi, en }, forms: { present, passe, futur } });

export const PHRASES: PhraseFamily[] = [
  // نتاصل ونتفاهم مع الناس
  f("envoyer-adresse", "contact", "نصيفط العنوان", "Nsift l3onwan", "Send the address",
    "Je t’envoie l’adresse.", "Je t’ai envoyé l’adresse.", "Je t’enverrai l’adresse."),
  f("appeler-agence", "contact", "نعيّط للوكالة", "N3iyet l l’agence", "Call the agency",
    "J’appelle l’agence.", "J’ai appelé l’agence.", "J’appellerai l’agence."),
  f("donner-numero", "contact", "نعطيه النمرة", "N3tih n-nemra", "Give someone my number",
    "Je lui donne mon numéro.", "Je lui ai donné mon numéro.", "Je lui donnerai mon numéro."),
  f("tu-me-manques", "contact", "توحّشتك", "Twahechtek", "Miss you",
    "Tu me manques.", "Tu m’as manqué.", "Tu me manqueras."),
  f("se-retrouver", "contact", "نتلاقاو", "Netla9aw", "Meet up",
    "On se retrouve à la gare.", "On s’est retrouvés à la gare.", "On se retrouvera à la gare."),
  f("manger-ensemble", "contact", "ناكلو مجموعين", "Naklou majmou3in", "Eat together",
    "On mange ensemble.", "On a mangé ensemble.", "On mangera ensemble."),
  f("tenir-au-courant", "contact", "نخبّرك بالجديد", "Nkhabrek b jdid", "Keep you posted",
    "Je te tiens au courant.", "Je t’ai tenu au courant.", "Je te tiendrai au courant."),
  f("voir-ensemble", "contact", "نشوفوها مجموعين", "Nchoufouha majmou3in", "Look at it together",
    "On voit ça ensemble.", "On a vu ça ensemble.", "On verra ça ensemble."),
  // نتحرّك وندبّر راسي
  f("prendre-tram", "move", "ناخد الترام", "Nakhed t-tram", "Take the tram",
    "Je prends le tram.", "J’ai pris le tram.", "Je prendrai le tram."),
  f("arriver-huit-heures", "move", "نوصلو فالثمنية", "Nouslou f tmenya", "Arrive at eight",
    "On arrive à huit heures.", "On est arrivés à huit heures.", "On arrivera à huit heures."),
  f("y-aller", "move", "نمشيو لتمّا", "Nemchiw l temma", "Go there",
    "On y va en tram.", "On y est allés en tram.", "On y ira en tram."),
  f("passer-chez-toi", "move", "ندوز عندك", "Ndouz 3andek", "Stop by your place",
    "Je passe chez toi.", "Je suis passé chez toi.", "Je passerai chez toi."),
  f("rentrer-a-pied", "move", "نرجع للدار على رجليّ", "Nerja3 l dar 3la rejliya", "Walk home",
    "Je rentre à pied.", "Je suis rentré à pied.", "Je rentrerai à pied."),
  f("dire-ou-descendre", "move", "هي كتبيّن ليا فين نهبط", "Hiya katbeyyen liya fin nehbet", "She tells me where to get off",
    "Elle me dit où descendre.", "Elle m’a dit où descendre.", "Elle me dira où descendre."),
  f("recuperer-ou", "move", "نسول على فين ناخدو", "Nsewwel 3la fin nakhdou", "Ask where to pick it up",
    "Tu le récupères où ?", "Tu l’as récupéré où ?", "Tu le récupéreras où ?"),
  f("y-a-du-monde", "move", "نسول واش كاين الزحام", "Nsewwel wach kayn zham", "Ask about crowds",
    "Y a du monde ?", "Y a eu du monde ?", "Y aura du monde ?"),
  // نشري ونخدم وننظّم وقتي
  f("faire-courses", "work", "نتقدّى", "Net9edda", "Get groceries",
    "Je fais les courses.", "J’ai fait les courses.", "Je ferai les courses."),
  f("en-prendre-deux", "work", "ناخد جوج", "Nakhed jouj", "Take two",
    "J’en prends deux.", "J’en ai pris deux.", "J’en prendrai deux."),
  f("payer-carte", "work", "نخلّص بالكارت", "Nkhaless b la carte", "Pay by card",
    "Je paie par carte.", "J’ai payé par carte.", "Je paierai par carte."),
  f("sen-occuper", "work", "نتكلف بها", "Netkellef biha", "Take care of it",
    "Je m’en occupe.", "Je m’en suis occupé.", "Je m’en occuperai."),
  f("finir-quelle-heure", "work", "نسولك فوقاش كتسالي", "Nsewlek fou9ach katsali", "Ask when you finish",
    "Vous finissez à quelle heure ?", "Vous avez fini à quelle heure ?", "Vous finirez à quelle heure ?"),
  f("pouvoir-venir", "work", "نقدر نجي", "Ne9der nji", "Be able to come",
    "Je peux venir.", "J’ai pu venir.", "Je pourrai venir."),
  f("avoir-temps", "work", "يكون عندي وقت ندوز", "Ykoun 3andi wa9t ndouz", "Have time to stop by",
    "J’ai le temps de passer.", "J’ai eu le temps de passer.", "J’aurai le temps de passer."),
  f("se-passer-bien", "work", "نهضر على كيف دازت حاجة", "Nehder 3la kif dazet haja", "Say how something goes",
    "Ça se passe bien.", "Ça s’est bien passé.", "Ça se passera bien."),
];

/** Fixed expressions, learned as-is (spec §4). */
export const FIXED_EXPRESSIONS = [
  "Ça marche.", "Ça me va.", "C’est bien ça ?", "Comment ça ?",
  "Pas de souci.", "Ça veut dire quoi ?", "Et toi ?", "Et vous ?",
];

// --- Pronouns: prendre le tram, changer de personne (spec §5) ---

export interface PronounRow {
  person: string;
  forms: Record<Tense, string>; // full sentence with "le tram"
}

export const PRONOUN_ROWS: PronounRow[] = [
  { person: "je", forms: { present: "Je prends le tram.", passe: "J’ai pris le tram.", futur: "Je prendrai le tram." } },
  { person: "tu", forms: { present: "Tu prends le tram.", passe: "Tu as pris le tram.", futur: "Tu prendras le tram." } },
  { person: "il / elle", forms: { present: "Elle prend le tram.", passe: "Elle a pris le tram.", futur: "Elle prendra le tram." } },
  { person: "on", forms: { present: "On prend le tram.", passe: "On a pris le tram.", futur: "On prendra le tram." } },
  { person: "nous", forms: { present: "Nous prenons le tram.", passe: "Nous avons pris le tram.", futur: "Nous prendrons le tram." } },
  { person: "vous", forms: { present: "Vous prenez le tram.", passe: "Vous avez pris le tram.", futur: "Vous prendrez le tram." } },
  { person: "ils / elles", forms: { present: "Ils prennent le tram.", passe: "Ils ont pris le tram.", futur: "Ils prendront le tram." } },
];

// --- Oral French (spec §6) ---

export interface OralCard {
  clear: string;
  heard: string;
  note: Localized;
}

export const ORAL_CARDS: OralCard[] = [
  { clear: "Tu es où ? / Tu as reçu le message ?", heard: "T’es où ? / T’as reçu le message ?",
    note: { darija: "مع صاحبي أو زميلي كنسمع السؤال كامل فدَفعة وحدة.", arabizi: "M3a sahbi wla zmili, kansme3 s-soual kamel f def3a wehda.", en: "With a friend or colleague, the whole question comes in one burst." } },
  { clear: "Je suis devant.", heard: "J’suis devant. (chuis devant)",
    note: { darija: "نفهم واحد كيشرح فين واقف.", arabizi: "Nfhem wahed kaychreh fin wa9ef.", en: "Understanding someone explaining where they're standing." } },
  { clear: "Je ne sais pas.", heard: "Je sais pas. / J’sais pas. (chais pas)",
    note: { darija: "نلتقط النفي حتى إلا سمعت غير « pas ».", arabizi: "Nel9et n-nafi hatta ila sme3t ghir « pas ».", en: "Catch the negation even if you only hear “pas”." } },
  { clear: "Il y a du monde ? / Il y en a encore ?", heard: "Y a du monde ? / Y en a encore ?",
    note: { darija: "فالگار، فالمحل ولا ملي نسول واش باقي شي حاجة.", arabizi: "F la gare, f l-mehel, wla mli nsewwel wach ba9i chi haja.", en: "At the station, in a shop, or asking if there's any left." } },
  { clear: "Je n’ai rien reçu.", heard: "J’ai rien reçu.",
    note: { darija: "نفس النفي هنا فيه « rien ». نعطي جواب على رسالة ما وصلاتش.", arabizi: "Nafs n-nafi hna fih « rien ». Njawb 3la message ma wselch.", en: "Here the negation is “rien”. Answering about a message that never arrived." } },
  { clear: "Je te rappelle après.", heard: "J’te rappelle après.",
    note: { darija: "نتدرّب نسمع « te » وسط سرعة الهضرة.", arabizi: "Netderreb nsme3 « te » west sor3at l-hadra.", en: "Train your ear to hear “te” inside fast speech." } },
  { clear: "Tu es disponible cet après-midi ?", heard: "T’es dispo cet aprèm ?",
    note: { darija: "« dispo / aprèm » كلمات مقصّرة.", arabizi: "« dispo / aprèm » kelmat m9essrin.", en: "“dispo / aprèm” are clipped words." } },
  { clear: "On va au restaurant ?", heard: "On va au resto ?",
    note: { darija: "« resto » هو الاختصار. « boulot » كلمة مألوفة على travail، و« bosser » على travailler.", arabizi: "« resto » huwa l-ikhtissar. « boulot » = travail, « bosser » = travailler.", en: "“resto” is the short form. “boulot” = work, “bosser” = to work." } },
  { clear: "Oui. / C’est difficile.", heard: "Ouais. / C’est la galère.",
    note: { darija: "نتعرّف عليهم بين الصحاب، ونختار جواب مناسب للي قدّامنا.", arabizi: "Net3erref 3lihom bin s-hab, w nkhtar jawab monasib l li 9oddamna.", en: "Recognise them among friends, and pick a reply that fits the person." } },
];

// --- 28-day programme (spec §8) ---

export interface ProgrammeDay {
  day: number;
  task: Localized;
  opening: string;
}

export interface ProgrammeWeek {
  week: number;
  theme: Localized;
  days: ProgrammeDay[];
}

const d = (day: number, darija: string, arabizi: string, en: string, opening: string): ProgrammeDay =>
  ({ day, task: { darija, arabizi, en }, opening });

export const PROGRAMME: ProgrammeWeek[] = [
  {
    week: 1,
    theme: { darija: "نخرج الجواب القصير", arabizi: "Nkherrej l-jawab l-9ssir", en: "Get the short answer out" },
    days: [
      d(1, "نتعرّف على نقطة البداية. نجاوب على دابا والبارح وغدّا قبل ما يبان النص.", "Net3erref 3la no9tat l-bidaya. Njawb 3la daba, lbareh w ghedda 9bel ma yban n-nass.", "Find your starting point. Answer about now, yesterday and tomorrow before seeing text.", "Tu fais quoi aujourd’hui ? T’as fait quoi hier ? Et demain, tu feras quoi ?"),
      d(2, "نلقى صاحبي قدّام المحطة. نسمع الصوت المجموع ونقول فين أنا.", "Nel9a sahbi 9oddam l-mehata. Nsme3 s-sout w ngoul fin ana.", "Meet a friend at the station. Hear the contracted form and say where you are.", "T’es où ? — J’suis devant l’entrée."),
      d(3, "نبدّل الشخص وأنا كنشرح شكون غادي بالترام.", "Nbeddel ch-chakhs w ana kanchreh chkoun ghadi b t-tram.", "Change the person while explaining who takes the tram.", "Moi, je prends le tram. Et elle ? — Elle prend le tram aussi."),
      d(4, "نطلب فالبولانجري ونبدّل الكمية ملي نسولوني.", "Netleb f l-boulangerie w nbeddel l-kemmiya mli ysewlouni.", "Order at the bakery and change the quantity when asked.", "Vous en prenez combien ? — J’en prends deux."),
      d(5, "ندخل لوكالة intérim ونخلّي سيرة ذاتية. نبدّل tu بـvous.", "Ndkhol l agence intérim w nkhelli CV. Nbeddel tu b vous.", "Walk into a temp agency and leave a CV. Switch tu to vous.", "Bonjour, je peux vous laisser mon CV ?"),
      d(6, "نوقف الهضرة باش نتأكّد من معلومة ما سمعتهاش.", "Nwa99ef l-hadra bach net2ekked men ma3louma ma sme3thach.", "Stop the conversation to check something you didn't hear.", "Vous pouvez répéter l’heure ? — Sept heures et demie."),
      d(7, "تحدّي دقيقة. نتّافق على قهوة. القهوة الأولى مسدودة، خاصنا نلقاو فين نتلاقاو.", "Tahaddi d9i9a. Nettafe9 3la 9ahwa. L-9ahwa l-oula msdouda, khassna nel9aw fin netla9aw.", "One-minute challenge. Arrange a coffee; the first café is closed, find where to meet.", "On se retrouve où, du coup ?"),
    ],
  },
  {
    week: 2,
    theme: { darija: "نحكي شنو وقع", arabizi: "Nehki chnou w9e3", en: "Tell what happened" },
    days: [
      d(8, "نحكي لصاحبي حاجة وحدة من البارح، ومن بعد هو يسولني فين.", "Nehki l sahbi haja wehda men lbareh, w men be3d houwa ysewwelni fin.", "Tell a friend one thing from yesterday, then they ask where.", "T’as fait quoi hier ? — J’ai bossé."),
      d(9, "نشرح علاش وصلنا متأخرين ونقترح نكمّلو الطريق.", "Nchreh 3lach wselna m2ekhrin w ne9tareh nkemmlou t-tri9.", "Explain why you're late and suggest how to continue.", "On a raté le tram."),
      d(10, "نبدّل المتكلم فحكاية الوصول ونسمع être فالماضي.", "Nbeddel l-motekallem f hkayat l-wossoul w nsme3 être f l-madi.", "Change the speaker in an arrival story; hear être in the past.", "Elle est arrivée avant moi."),
      d(11, "نفرّق شكون عيّط لشكون ملي الوكالة ترجع ليا الاتصال.", "Nferre9 chkoun 3iyet l chkoun mli l’agence terja3 liya l-ittissal.", "Tell who called whom when the agency calls back.", "L’agence m’a appelé. / J’ai appelé l’agence."),
      d(12, "نخبر صاحبي شكون جاوبت على الرسالة.", "Nkhabber sahbi chkoun jawbt 3la l-message.", "Tell a friend who you replied to.", "Tu lui as répondu ? — Oui, je lui ai répondu."),
      d(13, "نشرح لمول الدار بالتليفون شنو لاحظت وفين.", "Nchreh l moul d-dar b t-telephone chnou lahedt w fin.", "Explain to the landlord by phone what you noticed and where.", "J’ai vu de l’eau près de la fenêtre."),
      d(14, "تحدّي 90 ثانية. نحكي شنو وقع فالتوصيل ونردّ على سؤال مفاجئ على العنوان.", "Tahaddi 90 taniya. Nehki chnou w9e3 f t-tawssil w nredd 3la soual mofaji2 3la l3onwan.", "90-second challenge. Tell the delivery story and handle a surprise question about the address.", "J’ai appelé le client. Il m’a donné le code."),
    ],
  },
  {
    week: 3,
    theme: { darija: "نوعد، نسوّل، ونحدّد موعد", arabizi: "Nou3ed, nsewwel, w nhadded maw3id", en: "Promise, ask, set a time" },
    days: [
      d(15, "نتّافق فوقاش نرجع نعيّط من بعد الخدمة.", "Nettafe9 fou9ach nerja3 n3iyet men be3d l-khedma.", "Agree when you'll call back after work.", "Je te rappellerai après le boulot."),
      d(16, "نختار الطريق مع صاحبتي ونرجع للبلاصة بـy.", "Nkhtar t-tri9 m3a sahbti w nerja3 l l-blassa b y.", "Choose the route with a friend; refer back to the place with y.", "Comment on y va ? — On y ira en tram."),
      d(17, "نضبط مع زميل نهار ووقت باش نتلاقاو.", "Ndabet m3a zamil nhar w wa9t bach netla9aw.", "Fix a day and time to meet a colleague.", "Tu seras dispo demain ? — Oui, après six heures."),
      d(18, "نحجز جوج حوايج ونأكّد العدد.", "Nehjez jouj hwayej w n2ekked l3adad.", "Book two things and confirm the number.", "Vous en prendrez combien ? — J’en prendrai deux."),
      d(19, "الوكالة بدلات الساعة. نعرف فوقاش غتسالي الخدمة.", "L’agence beddlat s-sa3a. N3ref fou9ach ghatsali l-khedma.", "The agency changed the time. Find out when work ends.", "On finira à quelle heure ?"),
      d(20, "نصيفط العنوان. المستمع عارف شنو كنقصد، كنجرّب جوج ضمائر.", "Nsift l3onwan. L-mostami3 3aref chnou kan9sed, kanjerreb jouj dama2ir.", "Send the address. The listener knows what you mean: try two pronouns.", "L’adresse ? Je te l’enverrai ce soir."),
      d(21, "تحدّي دقيقتين. نحجز موعد، الساعة الأولى ما متوافقاش معايا، ونقترح بديل.", "Tahaddi joj d9aye9. Nehjez maw3id, s-sa3a l-oula ma mtafe9ach m3aya, w ne9tareh badil.", "Two-minute challenge. Book an appointment; the first time doesn't suit you, propose an alternative.", "Je pourrai passer jeudi. Ça vous va ?"),
    ],
  },
  {
    week: 4,
    theme: { darija: "نخرج من الحوار المحفوظ", arabizi: "Nkhrej men l-hiwar l-mahfoud", en: "Leave the memorised dialogue" },
    days: [
      d(22, "نطلب نفس الحاجة من صاحبي ومن واحد ما كنعرفوش.", "Netleb nafs l-haja men sahbi w men wahed ma kan3erfouch.", "Ask the same thing of a friend and of a stranger.", "Tu peux répéter ? / Vous pouvez répéter ?"),
      d(23, "مكالمة فيها رقم ما سمعتوش. نطلب الجزء اللي ضاع بالضبط.", "Mokalama fiha ra9m ma sme3touch. Netleb l-joz2 li da3 b d-dabt.", "A call with a number you missed. Ask for exactly the part you lost.", "J’ai pas entendu le numéro. C’est le douze ou le deux ?"),
      d(24, "نهضر مع زميل فـ42 على الويكاند ونتابع الجواب بسؤال من عندي.", "Nehder m3a zamil f 42 3la l-weekend w netabe3 l-jawab b soual men 3andi.", "Talk with a colleague about the weekend and follow up with your own question.", "T’as vu qui ce week-end ? — Des potes. — Et vous avez fait quoi ?"),
      d(25, "خدمة ديال التوصيل. نوضّح شنو متوفّر قبل ما نتّافق على موعد.", "Khedmat t-tawssil. Nwaddah chnou mtawwfer 9bel ma nettafe9 3la maw3id.", "Delivery job. Clarify what's provided before agreeing a time.", "Vous fournissez le vélo ? — Je pourrai commencer samedi."),
      d(26, "مقابلة ديال مطعم. نعطي تجربة حقيقية، التوقيت اللي كيناسبني، وسؤال من عندي.", "Mo9abalat mat3am. N3ti tajriba ha9i9iya, t-taw9it li kaynasbni, w soual men 3andi.", "Restaurant interview. Give real experience, your availability, and your own question.", "J’ai fait la plonge. Je suis dispo le week-end. Comment se passe la formation ?"),
      d(27, "موقف من الحياة اليومية وموقف من اختياري. نسمع صوت جديد ونرجع للجملة اللي حبساتني.", "Maw9if men l-hayat l-yawmiya w maw9if men ikhtiyari. Nsme3 sout jdid w nerja3 l l-jomla li habsatni.", "One everyday situation and one you choose. New voice; revisit the sentence that blocked you.", "Je n’ai pas compris la dernière phrase. Vous pouvez répéter ?"),
      d(28, "الاختبار الأخير. نعاود سؤال البداية للمقارنة، ثم ندوز جوج مهام جداد بنهاية مفتوحة.", "L-ikhtibar l-akhir. N3awd soual l-bidaya l l-mo9arana, temma ndouz jouj maham jdad b nihaya maftouha.", "Final test. Repeat the starting question to compare, then two new open-ended tasks.", "Vous avez dit huit heures ou dix-huit heures ?"),
    ],
  },
];
