import type { Tense } from "./verb-master";

/**
 * Daily-life phrase bank for the Top 30 verbs game.
 * Eight useful phrases per verb: things a newcomer in France actually says
 * or hears at home, at work, in transport, shopping, at a restaurant or
 * hotel, delivering, at the bank/admin, with friends and on the phone.
 * French stays untouched; Darija (Arabic script) sits underneath and the
 * English gloss stays small. `form` is the exact verb chunk inside `fr`,
 * used to blank/highlight it in objective drills.
 */

export type Top30PhraseContext =
  | "home" | "work" | "transport" | "shopping" | "restaurant"
  | "hotel" | "delivery" | "bank" | "friends" | "phone";

export type Top30PhrasePronoun = "je" | "tu" | "ilElleOn" | "nous" | "vous" | "ilsElles";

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

type PhraseTuple = [
  fr: string,
  form: string,
  darija: string,
  english: string,
  context: Top30PhraseContext,
  pronoun: Top30PhrasePronoun,
  tense: Tense,
];

function bank(verbId: string, rows: PhraseTuple[]): Top30Phrase[] {
  return rows.map(([fr, form, darija, english, context, pronoun, tense], i) => ({
    id: `${verbId}-phrase-${i + 1}`,
    verbId,
    fr,
    form,
    darija,
    english,
    context,
    pronoun,
    tense,
  }));
}

export const TOP30_PHRASES: Top30Phrase[] = [
  ...bank("etre", [
    ["Je suis prêt pour l'entretien.", "suis", "أنا واجد للمقابلة.", "I am ready for the interview.", "work", "je", "present"],
    ["Tu es libre ce soir ?", "es", "واش نتا خاوي هاد الليلة؟", "Are you free tonight?", "friends", "tu", "present"],
    ["Elle est à la maison.", "est", "هي في الدار.", "She is at home.", "home", "ilElleOn", "present"],
    ["Nous sommes en retard pour le train.", "sommes", "حنا معطلين على القطار.", "We are late for the train.", "transport", "nous", "present"],
    ["Vous êtes le responsable ?", "êtes", "واش نتا هو المسؤول؟", "Are you the manager?", "work", "vous", "present"],
    ["Ils sont dans la cuisine.", "sont", "هوما في الكوزينة.", "They are in the kitchen.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai été malade toute la journée.", "ai été", "البارح كنت مريض النهار كامل.", "Yesterday I was sick all day.", "home", "je", "passeCompose"],
    ["Demain, nous serons à l'agence à huit heures.", "serons", "غدا غادي نكونو في الوكالة مع الثمانية.", "Tomorrow we will be at the agency at eight.", "work", "nous", "futurSimple"],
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
  ]),
  ...bank("faire", [
    ["Je fais de mon mieux chaque jour.", "fais", "كندير جهدي كل نهار.", "I do my best every day.", "work", "je", "present"],
    ["Tu fais quoi ce week-end ?", "fais", "شنو غادي تدير في آخر الأسبوع؟", "What are you doing this weekend?", "friends", "tu", "present"],
    ["On fait une pause de dix minutes.", "fait", "غادي ناخدو استراحة ديال عشرة دقايق.", "We are taking a ten-minute break.", "work", "ilElleOn", "present"],
    ["Nous faisons les chambres le matin.", "faisons", "كنصاوبو الغرف في الصباح.", "We do the rooms in the morning.", "hotel", "nous", "present"],
    ["Vous faites la livraison aujourd'hui ?", "faites", "واش غادي توصلو اليوم؟", "Are you doing the delivery today?", "delivery", "vous", "present"],
    ["Ils font la vaisselle après le service.", "font", "كيغسلو الماعن بعد الخدمة.", "They do the dishes after the shift.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai fait les courses au marché.", "ai fait", "البارح تقديت من السوق.", "Yesterday I did the shopping at the market.", "shopping", "je", "passeCompose"],
    ["Demain, vous ferez l'inventaire.", "ferez", "غدا غادي تديرو الجرد.", "Tomorrow you will do the inventory.", "work", "vous", "futurSimple"],
  ]),
  ...bank("pouvoir", [
    ["Je peux commencer demain matin.", "peux", "نقدر نبدا غدا في الصباح.", "I can start tomorrow morning.", "work", "je", "present"],
    ["Tu peux m'aider, s'il te plaît ?", "peux", "تقدر تعاوني عافاك؟", "Can you help me, please?", "friends", "tu", "present"],
    ["Elle peut travailler le week-end.", "peut", "هي تقدر تخدم في آخر الأسبوع.", "She can work on weekends.", "work", "ilElleOn", "present"],
    ["Nous pouvons livrer avant midi.", "pouvons", "نقدرو نوصلو قبل الظهر.", "We can deliver before noon.", "delivery", "nous", "present"],
    ["Vous pouvez répéter, s'il vous plaît ?", "pouvez", "تقدر تعاود عافاك؟", "Can you repeat, please?", "phone", "vous", "present"],
    ["Ils peuvent payer par carte.", "peuvent", "يقدرو يخلصو بالبطاقة.", "They can pay by card.", "shopping", "ilsElles", "present"],
    ["Avant, je pouvais marcher une heure.", "pouvais", "قبل كنت نقدر نمشي ساعة.", "Before, I could walk for an hour.", "home", "je", "imparfait"],
    ["Demain, nous pourrons signer le contrat.", "pourrons", "غدا غادي نقدرو نوقعو العقد.", "Tomorrow we will be able to sign the contract.", "bank", "nous", "futurSimple"],
  ]),
  ...bank("vouloir", [
    ["Je veux un travail stable.", "veux", "بغيت خدمة ثابتة.", "I want a stable job.", "work", "je", "present"],
    ["Tu veux un café ?", "veux", "بغيتي قهوة؟", "Do you want a coffee?", "friends", "tu", "present"],
    ["Il veut une chambre calme.", "veut", "بغا غرفة هادئة.", "He wants a quiet room.", "hotel", "ilElleOn", "present"],
    ["Nous voulons le menu du jour.", "voulons", "بغينا قائمة اليوم.", "We want today's menu.", "restaurant", "nous", "present"],
    ["Vous voulez payer par carte ?", "voulez", "بغيتي تخلص بالبطاقة؟", "Do you want to pay by card?", "shopping", "vous", "present"],
    ["Elles veulent des heures en plus.", "veulent", "بغاو ساعات زيادة.", "They want extra hours.", "work", "ilsElles", "present"],
    ["Hier, j'ai voulu appeler l'agence.", "ai voulu", "البارح بغيت نعيط للوكالة.", "Yesterday I wanted to call the agency.", "phone", "je", "passeCompose"],
    ["Demain, vous voudrez visiter l'appartement ?", "voudrez", "غدا واش غادي تبغي تشوف الشقة؟", "Tomorrow, will you want to visit the flat?", "home", "vous", "futurSimple"],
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
  ]),
  ...bank("venir", [
    ["Je viens avec mes documents.", "viens", "غادي نجي بالوثائق ديالي.", "I am coming with my documents.", "bank", "je", "present"],
    ["Tu viens chez moi ce soir ?", "viens", "غادي تجي عندي هاد الليلة؟", "Are you coming to my place tonight?", "friends", "tu", "present"],
    ["Le client vient à la réception.", "vient", "الزبون جاي للاستقبال.", "The customer is coming to reception.", "hotel", "ilElleOn", "present"],
    ["Nous venons pour l'entretien.", "venons", "جايين على قبل المقابلة.", "We are coming for the interview.", "work", "nous", "present"],
    ["Vous venez de quelle ville ?", "venez", "من أي مدينة جيتي؟", "Which city do you come from?", "friends", "vous", "present"],
    ["Ils viennent livrer les cartons.", "viennent", "جايين يوصلو الصناديق.", "They are coming to deliver the boxes.", "delivery", "ilsElles", "present"],
    ["Hier, elle est venue avec son CV.", "est venue", "البارح جات بالسيرة الذاتية ديالها.", "Yesterday she came with her CV.", "work", "ilElleOn", "passeCompose"],
    ["Demain, je viendrai à huit heures.", "viendrai", "غدا غادي نجي مع الثمانية.", "Tomorrow I will come at eight.", "work", "je", "futurSimple"],
  ]),
  ...bank("prendre", [
    ["Je prends le RER pour aller travailler.", "prends", "كناخد القطار باش نمشي نخدم.", "I take the RER to go to work.", "transport", "je", "present"],
    ["Tu prends un café avec nous ?", "prends", "غادي تاخد قهوة معانا؟", "Are you having a coffee with us?", "friends", "tu", "present"],
    ["Elle prend le menu du jour.", "prend", "هي كتاخد قائمة اليوم.", "She is having today's menu.", "restaurant", "ilElleOn", "present"],
    ["Nous prenons les colis à l'entrepôt.", "prenons", "كناخدو الطرود من المستودع.", "We pick up the parcels at the warehouse.", "delivery", "nous", "present"],
    ["Vous prenez la carte ou les espèces ?", "prenez", "كتاخدو البطاقة ولا الفلوس؟", "Do you take card or cash?", "shopping", "vous", "present"],
    ["Ils prennent une pause à midi.", "prennent", "كياخدو استراحة في الظهر.", "They take a break at noon.", "work", "ilsElles", "present"],
    ["Hier, j'ai pris le bus à sept heures.", "ai pris", "البارح خديت الحافلة مع السبعة.", "Yesterday I took the bus at seven.", "transport", "je", "passeCompose"],
    ["Demain, nous prendrons le train de six heures.", "prendrons", "غدا غادي ناخدو قطار الستة.", "Tomorrow we will take the six o'clock train.", "transport", "nous", "futurSimple"],
  ]),
  ...bank("mettre", [
    ["Je mets mes documents dans mon sac.", "mets", "كنحط الوثائق ديالي في الشنطة.", "I put my documents in my bag.", "home", "je", "present"],
    ["Tu mets la table, s'il te plaît ?", "mets", "تقدر تحط الطبلة عافاك؟", "Can you set the table, please?", "home", "tu", "present"],
    ["Elle met les assiettes sur la table.", "met", "هي كتحط الصحون على الطبلة.", "She puts the plates on the table.", "restaurant", "ilElleOn", "present"],
    ["Nous mettons les cartons près de la porte.", "mettons", "كنحطو الصناديق حدا الباب.", "We put the boxes near the door.", "delivery", "nous", "present"],
    ["Vous mettez le badge avant d'entrer.", "mettez", "كتلبس البادج قبل ما تدخل.", "You put on the badge before entering.", "work", "vous", "present"],
    ["Ils mettent les serviettes dans la chambre.", "mettent", "كيحطو الفوط في الغرفة.", "They put the towels in the room.", "hotel", "ilsElles", "present"],
    ["Avant, je mettais mon sac ici.", "mettais", "قبل كنت كنحط الشنطة ديالي هنا.", "Before, I used to put my bag here.", "home", "je", "imparfait"],
    ["Demain, nous mettrons les produits en rayon.", "mettrons", "غدا غادي نحطو المنتجات في الرف.", "Tomorrow we will put the products on the shelf.", "shopping", "nous", "futurSimple"],
  ]),

  ...bank("dire", [
    ["Je dis bonjour au responsable.", "dis", "كنقول السلام للمسؤول.", "I say hello to the manager.", "work", "je", "present"],
    ["Tu dis merci au client.", "dis", "كتقول شكراً للزبون.", "You say thank you to the customer.", "restaurant", "tu", "present"],
    ["Elle dit son nom à la réception.", "dit", "هي كتقول سميتها في الاستقبال.", "She says her name at reception.", "hotel", "ilElleOn", "present"],
    ["Nous disons la vérité à l'agence.", "disons", "كنقولو الحقيقة للوكالة.", "We tell the agency the truth.", "bank", "nous", "present"],
    ["Vous dites votre adresse au téléphone.", "dites", "كتقول العنوان ديالك في الهاتف.", "You say your address on the phone.", "phone", "vous", "present"],
    ["Ils disent merci après le repas.", "disent", "كيقولو شكراً بعد الماكلة.", "They say thank you after the meal.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai dit mon nom au gardien.", "ai dit", "البارح قلت سميتي للحارس.", "Yesterday I told the guard my name.", "work", "je", "passeCompose"],
    ["Demain, nous dirons bonjour à la nouvelle équipe.", "dirons", "غدا غادي نقولو السلام للفريق الجديد.", "Tomorrow we will say hello to the new team.", "work", "nous", "futurSimple"],
  ]),
  ...bank("voir", [
    ["Je vois les horaires sur le mur.", "vois", "كنشوف الأوقات على الحيط.", "I see the schedule on the wall.", "work", "je", "present"],
    ["Tu vois la gare d'ici ?", "vois", "واش كتشوف المحطة من هنا؟", "Can you see the station from here?", "transport", "tu", "present"],
    ["Elle voit le prix sur l'étiquette.", "voit", "هي كتشوف الثمن على الملصق.", "She sees the price on the label.", "shopping", "ilElleOn", "present"],
    ["Nous voyons le client à la porte.", "voyons", "كنشوفو الزبون عند الباب.", "We see the customer at the door.", "delivery", "nous", "present"],
    ["Vous voyez le numéro de chambre ?", "voyez", "واش كتشوف رقم الغرفة؟", "Can you see the room number?", "hotel", "vous", "present"],
    ["Ils voient le train arriver.", "voient", "كيشوفو القطار كيوصل.", "They see the train arriving.", "transport", "ilsElles", "present"],
    ["Avant, je voyais la mer chaque été.", "voyais", "قبل كنت كنشوف البحر كل صيف.", "Before, I used to see the sea every summer.", "friends", "je", "imparfait"],
    ["Demain, vous verrez le nouveau planning.", "verrez", "غدا غادي تشوفو البرنامج الجديد.", "Tomorrow you will see the new schedule.", "work", "vous", "futurSimple"],
  ]),
  ...bank("savoir", [
    ["Je sais préparer les commandes.", "sais", "كنعرف نحضر الطلبات.", "I know how to prepare orders.", "work", "je", "present"],
    ["Tu sais où est la gare ?", "sais", "واش كتعرف فين المحطة؟", "Do you know where the station is?", "transport", "tu", "present"],
    ["Elle sait parler trois langues.", "sait", "هي كتعرف تهضر بثلاث لغات.", "She can speak three languages.", "friends", "ilElleOn", "present"],
    ["Nous savons fermer la cuisine proprement.", "savons", "كنعرفو نسدو الكوزينة بنظافة.", "We know how to close the kitchen cleanly.", "restaurant", "nous", "present"],
    ["Vous savez utiliser cette machine ?", "savez", "واش كتعرف تستعمل هاد الآلة؟", "Do you know how to use this machine?", "work", "vous", "present"],
    ["Ils savent où sont les produits frais.", "savent", "كيعرفو فين المنتجات الطرية.", "They know where the fresh products are.", "shopping", "ilsElles", "present"],
    ["Hier, j'ai su la réponse après l'appel.", "ai su", "البارح عرفت الجواب بعد المكالمة.", "Yesterday I found out the answer after the call.", "phone", "je", "passeCompose"],
    ["Demain, nous saurons le résultat.", "saurons", "غدا غادي نعرفو النتيجة.", "Tomorrow we will know the result.", "bank", "nous", "futurSimple"],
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
  ]),
  ...bank("parler", [
    ["Je parle lentement, mais je comprends.", "parle", "كنهضر بشوية، ولكن كنفهم.", "I speak slowly, but I understand.", "friends", "je", "present"],
    ["Tu parles français avec les clients ?", "parles", "واش كتهضر بالفرنسية مع الزبناء؟", "Do you speak French with customers?", "restaurant", "tu", "present"],
    ["Elle parle au téléphone avec l'agence.", "parle", "هي كتهضر في الهاتف مع الوكالة.", "She is talking on the phone with the agency.", "phone", "ilElleOn", "present"],
    ["Nous parlons avec le responsable.", "parlons", "كنهضرو مع المسؤول.", "We are talking with the manager.", "work", "nous", "present"],
    ["Vous parlez trop vite pour moi.", "parlez", "كتهضر بسرعة بزاف عليا.", "You speak too fast for me.", "bank", "vous", "present"],
    ["Ils parlent de leur travail.", "parlent", "كيهضرو على الخدمة ديالهم.", "They talk about their work.", "friends", "ilsElles", "present"],
    ["Hier, j'ai parlé avec le recruteur.", "ai parlé", "البارح هضرت مع مسؤول التوظيف.", "Yesterday I spoke with the recruiter.", "work", "je", "passeCompose"],
    ["Demain, nous parlerons du contrat.", "parlerons", "غدا غادي نهضرو على العقد.", "Tomorrow we will talk about the contract.", "bank", "nous", "futurSimple"],
  ]),
  ...bank("manger", [
    ["Je mange avant le service.", "mange", "كناكل قبل الخدمة.", "I eat before the shift.", "restaurant", "je", "present"],
    ["Tu manges à la maison ce soir ?", "manges", "غادي تاكل في الدار هاد الليلة؟", "Are you eating at home tonight?", "home", "tu", "present"],
    ["Elle mange un sandwich dans le train.", "mange", "هي كتاكل سندويتش في القطار.", "She is eating a sandwich on the train.", "transport", "ilElleOn", "present"],
    ["Nous mangeons à la cantine.", "mangeons", "كناكلو في المطعم ديال الخدمة.", "We eat in the canteen.", "work", "nous", "present"],
    ["Vous mangez ici ou à emporter ?", "mangez", "غادي تاكل هنا ولا تاخدها معاك؟", "Are you eating here or taking away?", "restaurant", "vous", "present"],
    ["Ils mangent avec leurs amis.", "mangent", "كياكلو مع الأصدقاء ديالهم.", "They eat with their friends.", "friends", "ilsElles", "present"],
    ["Hier, nous avons mangé après les livraisons.", "avons mangé", "البارح كلينا بعد التوصيلات.", "Yesterday we ate after the deliveries.", "delivery", "nous", "passeCompose"],
    ["Demain, vous mangerez à l'hôtel.", "mangerez", "غدا غادي تاكلو في الفندق.", "Tomorrow you will eat at the hotel.", "hotel", "vous", "futurSimple"],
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
  ]),
  ...bank("habiter", [
    ["J'habite près de la gare.", "habite", "كنسكن حدا المحطة.", "I live near the station.", "home", "je", "present"],
    ["Tu habites avec qui ?", "habites", "مع من ساكن؟", "Who do you live with?", "friends", "tu", "present"],
    ["Elle habite au troisième étage.", "habite", "هي ساكنة في الطابق الثالث.", "She lives on the third floor.", "home", "ilElleOn", "present"],
    ["Nous habitons dans le même quartier.", "habitons", "ساكنين في نفس الحي.", "We live in the same neighbourhood.", "home", "nous", "present"],
    ["Vous habitez loin du travail ?", "habitez", "واش ساكن بعيد على الخدمة؟", "Do you live far from work?", "work", "vous", "present"],
    ["Ils habitent à côté du marché.", "habitent", "ساكنين حدا السوق.", "They live next to the market.", "shopping", "ilsElles", "present"],
    ["Avant, j'habitais chez un ami.", "habitais", "قبل كنت ساكن عند صديق.", "Before, I lived at a friend's place.", "home", "je", "imparfait"],
    ["Demain, nous habiterons dans un studio.", "habiterons", "غدا غادي نسكنو في استوديو.", "Tomorrow we will live in a studio.", "home", "nous", "futurSimple"],
  ]),
  ...bank("aimer", [
    ["J'aime le contact avec les clients.", "aime", "كيعجبني التعامل مع الزبناء.", "I like dealing with customers.", "work", "je", "present"],
    ["Tu aimes le café sans sucre ?", "aimes", "واش كيعجبك القهوة بلا سكر؟", "Do you like coffee without sugar?", "friends", "tu", "present"],
    ["Elle aime travailler le matin.", "aime", "كيعجبها تخدم في الصباح.", "She likes working in the morning.", "work", "ilElleOn", "present"],
    ["Nous aimons ce quartier calme.", "aimons", "كيعجبنا هاد الحي الهادئ.", "We like this quiet neighbourhood.", "home", "nous", "present"],
    ["Vous aimez la chambre avec vue ?", "aimez", "واش عجباتك الغرفة اللي فيها منظر؟", "Do you like the room with a view?", "hotel", "vous", "present"],
    ["Ils aiment manger ensemble.", "aiment", "كيعجبهم ياكلو بجوج.", "They like eating together.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai aimé le nouveau planning.", "ai aimé", "البارح عجبني البرنامج الجديد.", "Yesterday I liked the new schedule.", "work", "je", "passeCompose"],
    ["Demain, vous aimerez la nouvelle équipe.", "aimerez", "غدا غادي يعجبكم الفريق الجديد.", "Tomorrow you will like the new team.", "work", "vous", "futurSimple"],
  ]),
  ...bank("regarder", [
    ["Je regarde l'heure avant de partir.", "regarde", "كنشوف الوقت قبل ما نخرج.", "I check the time before leaving.", "transport", "je", "present"],
    ["Tu regardes le prix avant d'acheter ?", "regardes", "واش كتشوف الثمن قبل ما تشري؟", "Do you check the price before buying?", "shopping", "tu", "present"],
    ["Elle regarde les réservations.", "regarde", "هي كتشوف الحجوزات.", "She is checking the bookings.", "hotel", "ilElleOn", "present"],
    ["Nous regardons le planning ensemble.", "regardons", "كنشوفو البرنامج بجوج.", "We look at the schedule together.", "work", "nous", "present"],
    ["Vous regardez le menu ?", "regardez", "واش كتشوف القائمة؟", "Are you looking at the menu?", "restaurant", "vous", "present"],
    ["Ils regardent l'adresse du client.", "regardent", "كيشوفو عنوان الزبون.", "They check the customer's address.", "delivery", "ilsElles", "present"],
    ["Avant, je regardais les offres chaque soir.", "regardais", "قبل كنت كنشوف العروض كل ليلة.", "Before, I used to look at job offers every evening.", "phone", "je", "imparfait"],
    ["Demain, nous regarderons le contrat ensemble.", "regarderons", "غدا غادي نشوفو العقد بجوج.", "Tomorrow we will look at the contract together.", "bank", "nous", "futurSimple"],
  ]),
  ...bank("ecouter", [
    ["J'écoute les consignes du responsable.", "écoute", "كنسمع تعليمات المسؤول.", "I listen to the manager's instructions.", "work", "je", "present"],
    ["Tu écoutes le message vocal ?", "écoutes", "واش كتسمع الرسالة الصوتية؟", "Are you listening to the voice message?", "phone", "tu", "present"],
    ["Elle écoute le client sans couper.", "écoute", "هي كتسمع الزبون بلا ما تقاطعو.", "She listens to the customer without interrupting.", "restaurant", "ilElleOn", "present"],
    ["Nous écoutons l'annonce dans le train.", "écoutons", "كنسمعو الإعلان في القطار.", "We listen to the announcement on the train.", "transport", "nous", "present"],
    ["Vous écoutez la radio le matin ?", "écoutez", "واش كتسمع الراديو في الصباح؟", "Do you listen to the radio in the morning?", "home", "vous", "present"],
    ["Ils écoutent les conseils de l'agence.", "écoutent", "كييسمعو نصائح الوكالة.", "They listen to the agency's advice.", "bank", "ilsElles", "present"],
    ["Hier, j'ai écouté le recruteur jusqu'à la fin.", "ai écouté", "البارح سمعت مسؤول التوظيف حتى النهاية.", "Yesterday I listened to the recruiter to the end.", "work", "je", "passeCompose"],
    ["Demain, nous écouterons les nouvelles consignes.", "écouterons", "غدا غادي نسمعو التعليمات الجديدة.", "Tomorrow we will listen to the new instructions.", "work", "nous", "futurSimple"],
  ]),
  ...bank("acheter", [
    ["J'achète un ticket pour le train.", "achète", "كنشري تذكرة للقطار.", "I buy a train ticket.", "transport", "je", "present"],
    ["Tu achètes le pain ce soir ?", "achètes", "غادي تشري الخبز هاد الليلة؟", "Are you buying bread tonight?", "shopping", "tu", "present"],
    ["Elle achète des légumes au marché.", "achète", "هي كتشري الخضرة من السوق.", "She buys vegetables at the market.", "shopping", "ilElleOn", "present"],
    ["Nous achetons les produits pour la cuisine.", "achetons", "كنشريو المنتجات للكوزينة.", "We buy products for the kitchen.", "restaurant", "nous", "present"],
    ["Vous achetez par carte ou en espèces ?", "achetez", "كتشري بالبطاقة ولا بالفلوس؟", "Do you buy by card or cash?", "shopping", "vous", "present"],
    ["Ils achètent des gants pour le travail.", "achètent", "كيشريو قفازات للخدمة.", "They buy gloves for work.", "work", "ilsElles", "present"],
    ["Hier, j'ai acheté un nouveau sac.", "ai acheté", "البارح شريت شنطة جديدة.", "Yesterday I bought a new bag.", "shopping", "je", "passeCompose"],
    ["Demain, nous achèterons les courses ensemble.", "achèterons", "غدا غادي نشريو التقدية بجوج.", "Tomorrow we will buy the groceries together.", "shopping", "nous", "futurSimple"],
  ]),
  ...bank("payer", [
    ["Je paie le loyer chaque mois.", "paie", "كنخلص الكراء كل شهر.", "I pay the rent every month.", "home", "je", "present"],
    ["Tu paies par carte ?", "paies", "واش غادي تخلص بالبطاقة؟", "Are you paying by card?", "shopping", "tu", "present"],
    ["Elle paie l'addition au restaurant.", "paie", "هي كتخلص الحساب في المطعم.", "She pays the bill at the restaurant.", "restaurant", "ilElleOn", "present"],
    ["Nous payons le transport avec le pass.", "payons", "كنخلصو النقل بالبطاقة الشهرية.", "We pay for transport with the pass.", "transport", "nous", "present"],
    ["Vous payez à la réception ?", "payez", "واش كتخلص في الاستقبال؟", "Do you pay at reception?", "hotel", "vous", "present"],
    ["Ils paient le client en espèces.", "paient", "كيخلصو الزبون بالفلوس.", "They pay the customer in cash.", "delivery", "ilsElles", "present"],
    ["Avant, je payais tout en espèces.", "payais", "قبل كنت كنخلص كلشي بالفلوس.", "Before, I paid for everything in cash.", "bank", "je", "imparfait"],
    ["Demain, vous paierez la facture.", "paierez", "غدا غادي تخلصو الفاتورة.", "Tomorrow you will pay the bill.", "bank", "vous", "futurSimple"],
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
  ]),
  ...bank("trouver", [
    ["Je trouve des offres près de chez moi.", "trouve", "كنلقى عروض حدا الدار.", "I find job offers near my home.", "work", "je", "present"],
    ["Tu trouves ton badge ?", "trouves", "واش لقيتي البادج ديالك؟", "Can you find your badge?", "work", "tu", "present"],
    ["Elle trouve le prix trop cher.", "trouve", "هي كتلقى الثمن غالي بزاف.", "She finds the price too expensive.", "shopping", "ilElleOn", "present"],
    ["Nous trouvons la banque à côté de la gare.", "trouvons", "كنلقاو البنك حدا المحطة.", "We find the bank next to the station.", "bank", "nous", "present"],
    ["Vous trouvez la chambre propre ?", "trouvez", "واش لقيتي الغرفة نظيفة؟", "Do you find the room clean?", "hotel", "vous", "present"],
    ["Ils trouvent un bon restaurant ici.", "trouvent", "كيلقاو مطعم مزيان هنا.", "They find a good restaurant here.", "restaurant", "ilsElles", "present"],
    ["Hier, j'ai trouvé une offre intéressante.", "ai trouvé", "البارح لقيت عرض مهم.", "Yesterday I found an interesting job offer.", "work", "je", "passeCompose"],
    ["Demain, nous trouverons une solution.", "trouverons", "غدا غادي نلقاو حل.", "Tomorrow we will find a solution.", "friends", "nous", "futurSimple"],
  ]),
  ...bank("demander", [
    ["Je demande les horaires au responsable.", "demande", "كنسول المسؤول على الأوقات.", "I ask the manager about the hours.", "work", "je", "present"],
    ["Tu demandes l'addition ?", "demandes", "واش غادي تطلب الحساب؟", "Are you asking for the bill?", "restaurant", "tu", "present"],
    ["Elle demande une serviette propre.", "demande", "هي كتطلب فوطة نظيفة.", "She asks for a clean towel.", "hotel", "ilElleOn", "present"],
    ["Nous demandons le chemin de la gare.", "demandons", "كنسولو على طريق المحطة.", "We ask the way to the station.", "transport", "nous", "present"],
    ["Vous demandez un reçu ?", "demandez", "واش بغيتي وصل؟", "Would you like a receipt?", "shopping", "vous", "present"],
    ["Ils demandent une pause après les livraisons.", "demandent", "كيطلبو استراحة بعد التوصيلات.", "They ask for a break after the deliveries.", "delivery", "ilsElles", "present"],
    ["Hier, j'ai demandé un rendez-vous à la banque.", "ai demandé", "البارح طلبت موعد في البنك.", "Yesterday I asked for an appointment at the bank.", "bank", "je", "passeCompose"],
    ["Demain, nous demanderons plus d'heures.", "demanderons", "غدا غادي نطلبو ساعات أكثر.", "Tomorrow we will ask for more hours.", "work", "nous", "futurSimple"],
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
  ]),
  ...bank("partir", [
    ["Je pars de la maison à sept heures.", "pars", "كنخرج من الدار مع السبعة.", "I leave home at seven.", "home", "je", "present"],
    ["Tu pars après le service ?", "pars", "واش غادي تمشي بعد الخدمة؟", "Are you leaving after the shift?", "work", "tu", "present"],
    ["Le train part dans cinq minutes.", "part", "القطار غادي يمشي بعد خمسة دقايق.", "The train leaves in five minutes.", "transport", "ilElleOn", "present"],
    ["Nous partons livrer les commandes.", "partons", "غادي نمشيو نوصلو الطلبات.", "We are leaving to deliver the orders.", "delivery", "nous", "present"],
    ["Vous partez à quelle heure demain ?", "partez", "مع أي ساعة غادي تمشي غدا؟", "What time are you leaving tomorrow?", "friends", "vous", "present"],
    ["Ils partent de l'hôtel à midi.", "partent", "كيغادرو الفندق في الظهر.", "They leave the hotel at noon.", "hotel", "ilsElles", "present"],
    ["Hier, je suis parti tôt du travail.", "suis parti", "البارح خرجت بكري من الخدمة.", "Yesterday I left work early.", "work", "je", "passeCompose"],
    ["Demain, nous partirons avant les embouteillages.", "partirons", "غدا غادي نمشيو قبل الازدحام.", "Tomorrow we will leave before the traffic.", "transport", "nous", "futurSimple"],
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
