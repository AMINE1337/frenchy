/* Story seasons B: hôtel (housekeeping) + retail (boulangerie / supermarché).
   Amine à Paris, français réel du travail : vous avec les clients et les chefs,
   contractions à l'oral avec les collègues et les amis. */

import type {
  Chapter,
  ChapterQuestion,
  ChapterVocab,
  Season,
  TenseId,
  TenseNote,
  TriText,
} from "./seasons-types";

const tri = (darija: string, english: string, francais: string): TriText => ({
  darija,
  english,
  francais,
});

/* Registres réutilisés : quand dire la forme formelle, quand dire la forme orale. */
const REG_CLIENT = tri(
  "M3a client: goul la forme formelle b \"vous\". L oral ghir m3a shabek.",
  "With a client: use the formal form with \"vous\". The oral form is only with friends.",
  "Avec un client : la forme formelle, avec « vous ». La forme orale, c'est pour les amis."
);
const REG_CHEF = tri(
  "M3a chef wla gouvernante: \"vous\" w kalimat wad7in. L oral khfif ghir ila howa bda bih.",
  "With a boss or housekeeper: \"vous\" and clear words. Light oral style only if they start it.",
  "Avec le chef : « vous » et des mots clairs. L'oral léger, seulement s'il commence."
);
const REG_COLLEGUE = tri(
  "M3a collègue: l oral normal, contractions bhal t'as, y'a, faut. L formel kayban b3id.",
  "With a colleague: oral French is normal, contractions like t'as, y'a, faut. Formal sounds distant.",
  "Avec un collègue : l'oral est normal, avec t'as, y'a, faut. Le formel semble distant."
);

const k = (fr: string, oral: string, darija: string, english: string) => ({
  fr,
  oral,
  darija,
  english,
});

const v = (
  fr: string,
  darija: string,
  english: string,
  defFr: string,
  pos: ChapterVocab["pos"] = "nom"
): ChapterVocab => ({ fr, darija, english, defFr, pos });

const t = (form: string, tense: TenseId, infinitive: string, person: string): TenseNote => ({
  form,
  tense,
  infinitive,
  person,
});

const q = (
  question: string,
  options: string[],
  answer: number,
  whyDarija: string,
  whyEn: string
): ChapterQuestion => ({ q: question, options, answer, whyDarija, whyEn });

/* ============================ SAISON HÔTEL ============================ */

const hotelCh1: Chapter = {
  id: "hotel-premier-jour",
  seasonId: "saison-hotel",
  n: 1,
  titleFr: "Housekeeping : premier jour",
  titleDarija: "Awel nhar f l'hôtel",
  titleEn: "Housekeeping: first day",
  emoji: "🛏️",
  scene: tri(
    "Amine kayebda khedma jdida f hôtel f Paris. Mme Leroy hiya la gouvernante, w Yassine collègue dyalo.",
    "Amine starts a new job in a Paris hotel. Mme Leroy is the head housekeeper, Yassine is his colleague.",
    "Amine commence un nouveau travail dans un hôtel à Paris. Mme Leroy est la gouvernante, Yassine est son collègue."
  ),
  paragraphs: [
    "Lundi matin, Amine est arrivé à l'hôtel à sept heures. Avant, il travaillait dans un restaurant et il ne connaissait pas les chambres. Mme Leroy, la gouvernante, l'attendait près de l'ascenseur avec un grand sourire et une liste.",
    "Elle a montré le chariot à Amine. Sur le chariot, il y avait des draps propres, des serviettes, du savon et des produits de nettoyage. Amine a pris un produit rouge, mais Yassine a dit : « Attention, celui-là, c'est pour la salle de bain ! »",
    "Amine a nettoyé sa première chambre lentement. Il a ouvert les fenêtres, il a fait le lit et il a vidé la poubelle. Soudain, un petit chat en peluche est tombé du lit. Amine a ri : le client dormait avec une peluche !",
    "À midi, Mme Leroy a regardé la chambre. « C'est propre, Amine. Demain, vous ferez six chambres et vous serez plus rapide. » Amine était fatigué, mais il était fier. Ce soir, il racontera tout à Khaoula.",
  ],
  dialogue: [
    {
      speaker: "Mme Leroy",
      formal: "Bonjour Amine, aujourd'hui vous allez nettoyer six chambres avec Yassine.",
      oral: "Alors Amine, aujourd'hui, c'est six chambres avec Yassine, ça va aller ?",
      darija: "Salam Amine, lyoum ghadi tneddef setta dyal chambres m3a Yassine.",
      english: "Hello Amine, today you will clean six rooms with Yassine.",
      register: REG_CHEF,
    },
    {
      speaker: "Amine",
      formal: "D'accord madame, je commence par quelle chambre, s'il vous plaît ?",
      oral: "D'accord madame, chuis prêt, je commence par quelle chambre ?",
      darija: "Wakha madame, ana wajed, b achmen chambre ghadi nbda ?",
      english: "OK madam, which room do I start with, please?",
      register: REG_CHEF,
    },
    {
      speaker: "Yassine",
      formal: "Tu prends le chariot, moi je prends les draps et les serviettes.",
      oral: "Toi, t'as le chariot, moi je prends les draps, ok ?",
      darija: "Nta khoud l chariot, ana ghadi nakhoud les draps w serviettes.",
      english: "You take the trolley, I'll take the sheets and towels.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "Merci Yassine, je vais faire attention aux produits de nettoyage.",
      oral: "Merci Yassine, je vais faire gaffe aux produits, promis.",
      darija: "Choukran Yassine, ghadi nred l bal l les produits.",
      english: "Thanks Yassine, I'll be careful with the cleaning products.",
      register: REG_COLLEGUE,
    },
  ],
  decisions: [
    {
      promptFr: "Amine ne sait pas quel produit utiliser. Qu'est-ce qu'il fait ?",
      prompt: tri(
        "Amine ma 3refch achmen produit ysta3mel. Ach ghadi ydir ?",
        "Amine doesn't know which product to use. What does he do?",
        "Amine ne sait pas quel produit utiliser. Que fait-il ?"
      ),
      options: [
        {
          text: "Il demande à Yassine avant de commencer.",
          outcome: tri(
            "Sahih ! Yassine kay3awno w ma kayn hata ghalat.",
            "Right! Yassine helps him and there is no mistake.",
            "Bonne idée ! Yassine l'aide et il n'y a pas d'erreur."
          ),
          good: true,
        },
        {
          text: "Il prend un produit au hasard.",
          outcome: tri(
            "Khatar ! Produit ghalat y9der ykhsser l meuble.",
            "Risky! The wrong product can damage the furniture.",
            "Dangereux ! Un mauvais produit peut abîmer le meuble."
          ),
        },
        {
          text: "Il ne nettoie pas la salle de bain.",
          outcome: tri(
            "Mme Leroy ghadi tchouf w ghadi tz3ef.",
            "Mme Leroy will see it and be annoyed.",
            "Mme Leroy va le voir et elle sera fâchée."
          ),
        },
      ],
    },
    {
      promptFr: "Mme Leroy dit : « Demain, six chambres. » Amine répond comment ?",
      prompt: tri(
        "Mme Leroy galet ghadda setta dyal chambres. Amine ach kayjaweb ?",
        "Mme Leroy says: tomorrow, six rooms. How does Amine answer?",
        "Mme Leroy dit : demain, six chambres. Amine répond comment ?"
      ),
      options: [
        {
          text: "« D'accord madame, je serai là à sept heures. »",
          outcome: tri(
            "Parfait : poli, wadah, b \"vous\" m3a la chef.",
            "Perfect: polite, clear, with \"vous\" for the boss.",
            "Parfait : poli et clair, avec « vous » pour la chef."
          ),
          good: true,
        },
        {
          text: "« Ouais, t'inquiète, ça va le faire. »",
          outcome: tri(
            "Zwin m3a sahbek, machi m3a la gouvernante.",
            "Fine with a friend, not with the head housekeeper.",
            "Bien avec un ami, pas avec la gouvernante."
          ),
        },
        {
          text: "Il ne dit rien et il part.",
          outcome: tri(
            "Mme Leroy ma ghadi tch t3ref wach fhem wla la.",
            "Mme Leroy won't know if he understood or not.",
            "Mme Leroy ne saura pas s'il a compris."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Mme Leroy",
    npcLine: "Amine, vous commencez par la chambre 204, d'accord ?",
    prompt: tri(
      "Jaweb b adab: goul wakha, w sewwel fin kayn l chariot.",
      "Answer politely: say OK, and ask where the trolley is.",
      "Réponds poliment : dis d'accord et demande où est le chariot."
    ),
    keywordGroups: [
      ["d'accord", "daccord", "tres bien", "bien sur"],
      ["chambre 204", "204"],
      ["chariot"],
      ["s'il vous plait", "sil vous plait", "madame"],
    ],
    tenseMarkers: ["je commence", "je vais", "je serai", "d'accord"],
    polite: "vous",
    modelFormal: "D'accord madame, je commence par la chambre 204. Où est le chariot, s'il vous plaît ?",
    modelOral: "D'accord madame, chuis prêt pour la 204. Le chariot, il est où ?",
    correction: tri(
      "M3a Mme Leroy dima \"madame\" w \"s'il vous plaît\".",
      "With Mme Leroy, always \"madame\" and \"s'il vous plaît\".",
      "Avec Mme Leroy, toujours « madame » et « s'il vous plaît »."
    ),
  },
  questions: [
    q(
      "À quelle heure Amine est arrivé à l'hôtel ?",
      ["À sept heures", "À midi", "À dix heures"],
      0,
      "L histoire katgoul : \"à sept heures\".",
      "The story says: \"à sept heures\"."
    ),
    q(
      "Qui est Mme Leroy ?",
      ["Une cliente", "La gouvernante", "La sœur d'Amine"],
      1,
      "Mme Leroy hiya la gouvernante, chef dyal housekeeping.",
      "Mme Leroy is the head housekeeper."
    ),
    q(
      "Qu'est-ce qui est tombé du lit ?",
      ["Un téléphone", "Un passeport", "Un chat en peluche"],
      2,
      "Tah chat en peluche mn l lit, w Amine d7ek.",
      "A toy cat fell from the bed, and Amine laughed."
    ),
    q(
      "Combien de chambres Amine fera demain ?",
      ["Deux chambres", "Six chambres", "Dix chambres"],
      1,
      "Mme Leroy galet : \"Demain, vous ferez six chambres\".",
      "Mme Leroy said: \"Demain, vous ferez six chambres\"."
    ),
  ],
  keyPhrases: [
    k("Je commence par quelle chambre, s'il vous plaît ?", "Je commence par laquelle ?", "B achmen chambre nbda, 3afak ?", "Which room do I start with, please?"),
    k("Où est le chariot, s'il vous plaît ?", "Le chariot, il est où ?", "Fin kayn l chariot, 3afak ?", "Where is the trolley, please?"),
    k("Je vais faire attention aux produits.", "Je vais faire gaffe aux produits.", "Ghadi nred l bal l les produits.", "I'll be careful with the products."),
    k("La chambre est propre et prête.", "La chambre, c'est bon, c'est propre.", "La chambre n9iya w wajda.", "The room is clean and ready."),
    k("Je serai là à sept heures.", "Je serai là à sept heures, promis.", "Ghadi nkoun hna f seb3a.", "I'll be there at seven."),
    k("Vous pouvez me montrer, s'il vous plaît ?", "Tu peux me montrer vite fait ?", "T9der twerrini, 3afak ?", "Can you show me, please?"),
  ],
  vocab: [
    v("la chambre", "la chambre / l bit", "the room", "La pièce où le client dort."),
    v("le chariot", "l chariot dyal lkhedma", "the trolley / cart", "Il porte les draps, les serviettes et les produits."),
    v("la gouvernante", "la chef dyal housekeeping", "the head housekeeper", "La chef des femmes et valets de chambre."),
    v("le drap", "drap / lizar dyal l lit", "the sheet", "Le tissu propre sur le lit."),
    v("la serviette", "serviette / fouta", "the towel", "Pour sécher le corps après la douche."),
    v("le produit de nettoyage", "produit dyal tnedif", "the cleaning product", "Un liquide pour nettoyer."),
    v("le savon", "saboun", "the soap", "Pour laver les mains et le corps."),
    v("la salle de bain", "salle de bain / hammam", "the bathroom", "La pièce avec la douche et les toilettes."),
    v("nettoyer", "yneddef", "to clean", "Rendre une pièce propre.", "verbe"),
    v("propre", "n9i", "clean", "Pas sale, beau et net.", "adjectif"),
    v("la poubelle", "poubelle / zbel", "the bin", "On met les déchets dedans."),
    v("l'ascenseur", "ascenseur / lift", "the lift / elevator", "Il monte et descend dans l'hôtel."),
  ],
  grammar: {
    title: "Le futur simple pour demain : vous ferez, vous serez",
    note: tri(
      "F lkhedma, la chef katgoul ach ghadi ykoun ghadda : \"vous ferez\", \"vous serez\". Futur simple = ghadda / men be3d.",
      "At work, the boss says what will happen tomorrow: \"vous ferez\", \"vous serez\". Futur simple = tomorrow / later.",
      "Au travail, la chef dit demain : « vous ferez », « vous serez ». Le futur simple parle de demain."
    ),
    linkView: "verbs",
  },
  tenses: [
    t("est arrivé", "passeCompose", "arriver", "il"),
    t("travaillait", "imparfait", "travailler", "il"),
    t("connaissait", "imparfait", "connaître", "il"),
    t("a montré", "passeCompose", "montrer", "elle"),
    t("il y avait", "imparfait", "avoir (il y a)", "il"),
    t("a nettoyé", "passeCompose", "nettoyer", "il"),
    t("vous ferez", "futurSimple", "faire", "vous"),
    t("vous serez", "futurSimple", "être", "vous"),
    t("je commence", "present", "commencer", "je"),
    t("tu prends", "present", "prendre", "tu"),
  ],
  expressions: [
    { text: "salle de bain", darija: "hammam / salle de bain", english: "bathroom", defFr: "La pièce avec la douche." },
    { text: "produits de nettoyage", darija: "produits dyal tnedif", english: "cleaning products", defFr: "Les liquides pour nettoyer." },
    { text: "faire attention", darija: "yred l bal", english: "to be careful", defFr: "Regarder bien, ne pas faire d'erreur." },
  ],
  extension: {
    line: "Bien que ce soit son premier jour, Amine s'en est plutôt bien sorti, ce qui a rassuré la gouvernante.",
    question: "Pourquoi Mme Leroy est-elle rassurée, à ton avis ?",
    answerHint: tri(
      "Hit Amine neddef la chambre mzyan f awel nhar.",
      "Because Amine cleaned the room well on his first day.",
      "Parce qu'Amine a bien nettoyé la chambre le premier jour."
    ),
  },
};

const hotelCh2: Chapter = {
  id: "hotel-draps-serviettes",
  seasonId: "saison-hotel",
  n: 2,
  titleFr: "Draps et serviettes",
  titleDarija: "Les draps w serviettes",
  titleEn: "Sheets and towels",
  emoji: "🛏️",
  scene: tri(
    "Nhar tani: Amine kayt3allem ybeddel les draps w ydir lit au carré m3a Yassine.",
    "Day two: Amine learns to change sheets and make a perfect bed with Yassine.",
    "Deuxième jour : Amine apprend à changer les draps et à faire un lit au carré avec Yassine."
  ),
  paragraphs: [
    "Le deuxième jour, Amine savait déjà où était le chariot. Avant, au Maroc, il faisait son lit vite, sans regarder les détails. Ici, Mme Leroy voulait un lit au carré, beau comme dans un magazine.",
    "Yassine a enlevé les draps sales et il a mis des draps propres. « Tu tires bien les coins, comme ça », il a expliqué. Amine a tiré fort, et soudain le drap a sauté comme un trampoline. Les deux ont ri très fort.",
    "Après, Amine a plié les serviettes propres dans la salle de bain. Il a mis deux grandes serviettes, deux petites et un tapis de bain. Il vérifiait tout : le savon, le papier toilette et les verres.",
    "Mme Leroy est entrée et elle a touché le lit. « Très bien, Amine. Demain, vous changerez les draps tout seul et vous préparerez les serviettes. » Amine a souri : le lit au carré, maintenant, il le connaît.",
  ],
  dialogue: [
    {
      speaker: "Yassine",
      formal: "Tu enlèves les draps sales, et moi je mets les draps propres.",
      oral: "Toi, t'enlèves les draps sales, moi je mets les propres, ok ?",
      darija: "Nta 7eyyed les draps lweskhin, ana ghadi ndir n9iyin.",
      english: "You take off the dirty sheets, I'll put the clean ones on.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "D'accord, mais je ne sais pas faire un lit au carré.",
      oral: "Ok, mais le lit au carré, chais pas le faire, moi.",
      darija: "Wakha, walakin ma kan3refch ndir lit au carré.",
      english: "OK, but I don't know how to make a perfect bed.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Yassine",
      formal: "Regarde, tu tires les coins et tu plies le drap sous le matelas.",
      oral: "Regarde, tu tires les coins et tu plies sous le matelas, c'est tout.",
      darija: "Chouf, jbed les coins w tni drap teht l matelas.",
      english: "Look, you pull the corners and fold the sheet under the mattress.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "Merci, je vais essayer. Les serviettes propres sont sur le chariot ?",
      oral: "Merci, j'essaie. Les serviettes propres, elles sont sur le chariot ?",
      darija: "Choukran, ghadi njerreb. Serviettes n9iyin f l chariot ?",
      english: "Thanks, I'll try. Are the clean towels on the trolley?",
      register: REG_COLLEGUE,
    },
  ],
  decisions: [
    {
      promptFr: "Le drap d'Amine n'est pas beau. Qu'est-ce qu'il fait ?",
      prompt: tri(
        "Drap dyal Amine machi zwin. Ach ghadi ydir ?",
        "Amine's sheet doesn't look good. What does he do?",
        "Le drap d'Amine n'est pas beau. Que fait-il ?"
      ),
      options: [
        {
          text: "Il recommence et il tire bien les coins.",
          outcome: tri(
            "Sahih ! B chwiya w b sabr, lit kaywelli zwin.",
            "Right! Slowly and patiently, the bed becomes beautiful.",
            "Bonne idée ! Lentement, le lit devient beau."
          ),
          good: true,
        },
        {
          text: "Il cache le problème avec les oreillers.",
          outcome: tri(
            "Mme Leroy ghadi tchouf kolchi, hiya katred l bal l détails.",
            "Mme Leroy will see everything, she checks details.",
            "Mme Leroy voit tout, elle regarde les détails."
          ),
        },
        {
          text: "Il laisse le lit comme ça et il part.",
          outcome: tri(
            "Client ghadi ychouf lit machi m9ad w ma ghadi y3ejboch.",
            "The client will see a messy bed and won't like it.",
            "Le client verra un lit mal fait, il n'aimera pas."
          ),
        },
      ],
    },
    {
      promptFr: "Il manque une serviette propre sur le chariot. Amine dit quoi ?",
      prompt: tri(
        "Na9sa serviette n9iya f chariot. Amine ach kaygoul ?",
        "A clean towel is missing on the trolley. What does Amine say?",
        "Il manque une serviette propre. Amine dit quoi ?"
      ),
      options: [
        {
          text: "« Yassine, il manque une serviette, tu peux m'aider ? »",
          outcome: tri(
            "Parfait m3a collègue : wadah w b adab.",
            "Perfect with a colleague: clear and polite.",
            "Parfait avec un collègue : clair et poli."
          ),
          good: true,
        },
        {
          text: "« C'est ton problème, pas le mien. »",
          outcome: tri(
            "Hadi machi tari9a m3a équipe. Yassine ghadi yz3ef.",
            "That's not how a team talks. Yassine will be annoyed.",
            "Ce n'est pas une phrase d'équipe. Yassine sera fâché."
          ),
        },
        {
          text: "Il met une serviette sale dans la chambre.",
          outcome: tri(
            "Jamais ! Serviette wesekha = client mécontent.",
            "Never! A dirty towel means an unhappy client.",
            "Jamais ! Une serviette sale, c'est un client mécontent."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Yassine",
    npcLine: "Amine, tu peux finir les serviettes de la 204 ?",
    prompt: tri(
      "Jaweb Yassine: goul wakha, w goul belli ghadi tbeddel les draps men be3d.",
      "Answer Yassine: say OK, and say you will change the sheets after.",
      "Réponds à Yassine : dis oui et dis que tu changeras les draps après."
    ),
    keywordGroups: [
      ["oui", "d'accord", "ok", "bien sur"],
      ["serviettes"],
      ["draps"],
      ["apres", "ensuite", "je change", "je changerai"],
    ],
    tenseMarkers: ["je finis", "je vais", "je changerai", "je change"],
    polite: "tu",
    modelFormal: "Oui, je finis les serviettes et ensuite je changerai les draps.",
    modelOral: "Ouais, je finis les serviettes et après je change les draps.",
    correction: tri(
      "M3a Yassine, \"ouais\" w \"après\" normal f l oral.",
      "With Yassine, \"ouais\" and \"après\" are normal in speech.",
      "Avec Yassine, « ouais » et « après » sont normaux à l'oral."
    ),
  },
  questions: [
    q(
      "Qu'est-ce que Mme Leroy veut pour le lit ?",
      ["Un lit au carré", "Un lit rouge", "Pas de lit"],
      0,
      "Bghat lit au carré, zwin bhal magazine.",
      "She wants a perfect, square-made bed."
    ),
    q(
      "Pourquoi Amine et Yassine ont ri ?",
      ["Le drap a sauté comme un trampoline", "Un client a chanté", "Le chariot est tombé"],
      0,
      "Drap n9ez bhal trampoline mli jbed b l9owa.",
      "The sheet jumped like a trampoline when he pulled hard."
    ),
    q(
      "Combien de grandes serviettes Amine a mises ?",
      ["Une", "Deux", "Cinq"],
      1,
      "Dar jouj serviettes kbar w jouj sghar.",
      "He put two large towels and two small ones."
    ),
    q(
      "Qu'est-ce qu'Amine fera demain ?",
      ["Il changera les draps tout seul", "Il dormira à l'hôtel", "Il partira en vacances"],
      0,
      "Mme Leroy galet : ghadda ghadi tbeddel draps bouhdek.",
      "Mme Leroy said he will change the sheets alone tomorrow."
    ),
  ],
  keyPhrases: [
    k("Je change les draps de la chambre.", "Je change les draps, là.", "Kanbeddel les draps dyal la chambre.", "I'm changing the room's sheets."),
    k("Il manque une serviette propre.", "Y'a une serviette qui manque.", "Na9sa serviette n9iya.", "A clean towel is missing."),
    k("Tu peux me montrer comment faire ?", "Tu peux me montrer vite fait ?", "T9der twerrini kifach ?", "Can you show me how?"),
    k("Le lit est prêt, tout est propre.", "Le lit, c'est bon, tout est propre.", "Lit wajed, kolchi n9i.", "The bed is ready, everything is clean."),
    k("Je tire bien les coins du drap.", "Je tire les coins, comme ça.", "Kanjbed les coins dyal drap mzyan.", "I pull the sheet corners well."),
    k("Je vérifie la salle de bain.", "Je check la salle de bain.", "Kanverifi salle de bain.", "I'm checking the bathroom."),
  ],
  vocab: [
    v("le drap propre", "drap n9i", "the clean sheet", "Le drap nouveau, pas sale."),
    v("le drap sale", "drap weskh", "the dirty sheet", "Le drap déjà utilisé par le client."),
    v("le lit au carré", "lit m9ad bhal carré", "a perfectly made bed", "Un lit très beau, avec les coins bien pliés.", "expression"),
    v("le coin", "l coin / rken", "the corner", "Le bout du drap ou de la pièce."),
    v("le matelas", "l matelas", "the mattress", "La partie douce du lit, sous les draps."),
    v("plier", "ytni", "to fold", "Mettre le tissu en deux ou en quatre.", "verbe"),
    v("tirer", "yjbed", "to pull", "Prendre et tirer vers soi.", "verbe"),
    v("le tapis de bain", "tapis dyal salle de bain", "the bath mat", "Le petit tapis devant la douche."),
    v("le papier toilette", "papier toilette", "toilet paper", "Le papier dans les toilettes."),
    v("sale", "weskh", "dirty", "Pas propre.", "adjectif"),
    v("vérifier", "yverifi / ychouf mzyan", "to check", "Regarder si tout est bien.", "verbe"),
    v("l'oreiller", "oreiller / mkhedda", "the pillow", "On met la tête dessus pour dormir."),
  ],
  grammar: {
    title: "L'imparfait pour les habitudes : il faisait, il vérifiait",
    note: tri(
      "Imparfait = habitude f lpassé: \"il faisait son lit vite\". Machi nhar wahed, hiya tari9a dyalo dima.",
      "Imparfait = past habit: \"il faisait son lit vite\". Not one day, his usual way.",
      "L'imparfait parle des habitudes : « il faisait son lit vite », c'était toujours comme ça."
    ),
    linkView: "grammar",
  },
  tenses: [
    t("savait", "imparfait", "savoir", "il"),
    t("faisait", "imparfait", "faire", "il"),
    t("voulait", "imparfait", "vouloir", "elle"),
    t("a enlevé", "passeCompose", "enlever", "il"),
    t("a plié", "passeCompose", "plier", "il"),
    t("vérifiait", "imparfait", "vérifier", "il"),
    t("vous changerez", "futurSimple", "changer", "vous"),
    t("vous préparerez", "futurSimple", "préparer", "vous"),
    t("tu enlèves", "present", "enlever", "tu"),
    t("je ne sais pas", "present", "savoir", "je"),
  ],
  expressions: [
    { text: "lit au carré", darija: "lit m9ad parfait", english: "perfectly made bed", defFr: "Un lit très beau, coins bien pliés." },
    { text: "draps propres", darija: "draps n9iyin", english: "clean sheets", defFr: "Des draps nouveaux, pas sales." },
    { text: "salle de bain", darija: "hammam", english: "bathroom", defFr: "La pièce avec la douche." },
  ],
  extension: {
    line: "À force de répéter les mêmes gestes chaque matin, Amine finira par faire un lit au carré en trois minutes.",
    question: "Pourquoi Amine deviendra-t-il rapide ?",
    answerHint: tri(
      "Hit kay3awed nafs les gestes kol sbah.",
      "Because he repeats the same movements every morning.",
      "Parce qu'il répète les mêmes gestes chaque matin."
    ),
  },
};

const hotelCh3: Chapter = {
  id: "hotel-linge-buanderie",
  seasonId: "saison-hotel",
  n: 3,
  titleFr: "Le linge et la buanderie",
  titleDarija: "L linge w buanderie",
  titleEn: "Laundry and the laundry room",
  emoji: "🧺",
  scene: tri(
    "Amine kaymchi l buanderie: trier l linge, machine, repasser. W kayn surprise m3a chemise rose !",
    "Amine goes to the laundry room: sorting, machines, ironing. And a pink-shirt surprise!",
    "Amine va à la buanderie : trier le linge, la machine, repasser. Et une surprise avec une chemise rose !"
  ),
  paragraphs: [
    "Mercredi, Mme Leroy a envoyé Amine à la buanderie. Avant, il lavait ses vêtements à la main dans sa petite chambre. Ici, il y avait de grandes machines qui tournaient toute la journée avec du linge blanc.",
    "Amine a trié le linge : les draps blancs d'un côté, les serviettes de l'autre. Soudain, il a vu une chemise rouge dans le linge blanc. « Oh non ! Si je lave ça, tout deviendra rose ! » Il a enlevé la chemise très vite.",
    "Yassine est arrivé avec un grand sac de linge sale. « T'as bien trié ? a-t-il demandé. La semaine dernière, je mettais tout ensemble et Mme Leroy n'était pas contente. » Amine a ri et il a montré la chemise rouge.",
    "Après, Amine a repassé des serviettes et il les a pliées proprement. Mme Leroy a dit : « Demain, vous préparerez le linge pour tout l'étage. » Amine était content : la buanderie, ce n'était plus un mystère.",
  ],
  dialogue: [
    {
      speaker: "Mme Leroy",
      formal: "Amine, vous allez trier le linge à la buanderie ce matin.",
      oral: "Amine, ce matin, c'est le linge à la buanderie, d'accord ?",
      darija: "Amine, had sbah ghadi trier l linge f buanderie.",
      english: "Amine, you will sort the laundry in the laundry room this morning.",
      register: REG_CHEF,
    },
    {
      speaker: "Amine",
      formal: "D'accord madame, je mets les draps blancs dans cette machine ?",
      oral: "D'accord madame, les draps blancs, c'est dans cette machine ?",
      darija: "Wakha madame, les draps lbyed f had machine ?",
      english: "OK madam, do I put the white sheets in this machine?",
      register: REG_CHEF,
    },
    {
      speaker: "Yassine",
      formal: "Attention, tu ne dois pas mélanger les couleurs avec le blanc.",
      oral: "Fais gaffe, faut pas mélanger les couleurs avec le blanc, hein.",
      darija: "Red l bal, ma khassch tkhllet les couleurs m3a lbyed.",
      english: "Careful, you must not mix colours with the white laundry.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "Je sais, j'ai trouvé une chemise rouge dans le linge blanc !",
      oral: "Je sais, j'ai trouvé une chemise rouge dans le blanc, imagine !",
      darija: "3reft, l9it chemise hamra f l linge lbyed !",
      english: "I know, I found a red shirt in the white laundry!",
      register: REG_COLLEGUE,
    },
  ],
  decisions: [
    {
      promptFr: "Amine voit une chemise rouge dans le linge blanc. Il fait quoi ?",
      prompt: tri(
        "Amine chaf chemise hamra f linge lbyed. Ach ydir ?",
        "Amine sees a red shirt in the white laundry. What does he do?",
        "Amine voit une chemise rouge dans le blanc. Que fait-il ?"
      ),
      options: [
        {
          text: "Il enlève la chemise avant de laver.",
          outcome: tri(
            "Sahih ! L linge kayeb9a byed, machi rose.",
            "Right! The laundry stays white, not pink.",
            "Bonne idée ! Le linge reste blanc, pas rose."
          ),
          good: true,
        },
        {
          text: "Il lave tout ensemble, c'est plus rapide.",
          outcome: tri(
            "Kolchi ghadi ywelli rose w Mme Leroy ghadi tz3ef bezzaf.",
            "Everything will turn pink and Mme Leroy will be very angry.",
            "Tout deviendra rose et Mme Leroy sera très fâchée."
          ),
        },
        {
          text: "Il cache la chemise dans sa poche.",
          outcome: tri(
            "Chemise dyal client ? Khassha trje3 l blast-ha, machi poche.",
            "A client's shirt? It must go back to its place, not a pocket.",
            "La chemise d'un client ? Elle doit retourner à sa place."
          ),
        },
      ],
    },
    {
      promptFr: "La machine fait un bruit bizarre. Amine dit quoi à Mme Leroy ?",
      prompt: tri(
        "Machine katdir sout gharib. Amine ach ygoul l Mme Leroy ?",
        "The machine makes a strange noise. What does Amine tell Mme Leroy?",
        "La machine fait un bruit bizarre. Amine dit quoi ?"
      ),
      options: [
        {
          text: "« Madame, la machine fait un bruit bizarre, vous pouvez regarder ? »",
          outcome: tri(
            "Parfait : wadah, poli, w kay3lem la chef bekri.",
            "Perfect: clear, polite, and he warns the boss early.",
            "Parfait : clair, poli, il prévient la chef tôt."
          ),
          good: true,
        },
        {
          text: "« La machine est cassée, c'est pas ma faute. »",
          outcome: tri(
            "Defensif bezzaf. Goul l mochkil, machi l faute.",
            "Too defensive. Say the problem, not whose fault it is.",
            "Trop défensif. Dis le problème, pas la faute."
          ),
        },
        {
          text: "Il ne dit rien, ce n'est pas son problème.",
          outcome: tri(
            "Machine t9der tkhesser w lkhedma ghadi twa9ef.",
            "The machine can break and work will stop.",
            "La machine peut casser et le travail s'arrêtera."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Yassine",
    npcLine: "Alors, la buanderie, c'était comment ?",
    prompt: tri(
      "Jaweb Yassine: goul belli triyti l linge w l9iti chemise hamra.",
      "Answer Yassine: say you sorted the laundry and found a red shirt.",
      "Réponds à Yassine : dis que tu as trié le linge et trouvé une chemise rouge."
    ),
    keywordGroups: [
      ["trie", "trier", "j'ai trie"],
      ["linge"],
      ["chemise rouge", "chemise"],
      ["blanc", "machine", "buanderie"],
    ],
    tenseMarkers: ["j'ai", "je vais", "c'etait", "j'ai trouve", "j'ai trie"],
    polite: "tu",
    modelFormal: "J'ai trié le linge et j'ai trouvé une chemise rouge dans le blanc.",
    modelOral: "J'ai trié le linge et y'avait une chemise rouge dans le blanc, imagine !",
    correction: tri(
      "Passé composé l ach tsala: \"j'ai trié\", \"j'ai trouvé\".",
      "Passé composé for finished things: \"j'ai trié\", \"j'ai trouvé\".",
      "Le passé composé pour les choses finies : « j'ai trié », « j'ai trouvé »."
    ),
  },
  questions: [
    q(
      "Où Mme Leroy a envoyé Amine mercredi ?",
      ["À la buanderie", "Au restaurant", "À la réception"],
      0,
      "Sifetato l buanderie bach ydir trier l linge.",
      "She sent him to the laundry room to sort laundry."
    ),
    q(
      "Qu'est-ce qu'Amine a trouvé dans le linge blanc ?",
      ["Un chat", "Une chemise rouge", "Un passeport"],
      1,
      "L9a chemise hamra, w 7eyyedha b zerba.",
      "He found a red shirt and removed it quickly."
    ),
    q(
      "Qu'est-ce qui se passe si on lave la chemise rouge avec le blanc ?",
      ["Tout devient rose", "Tout devient propre", "Rien"],
      0,
      "Kolchi ghadi ywelli rose, bhal ma gal Amine.",
      "Everything turns pink, as Amine said."
    ),
    q(
      "Qu'est-ce qu'Amine préparera demain ?",
      ["Le petit déjeuner", "Le linge pour tout l'étage", "Les factures"],
      1,
      "Mme Leroy galet : ghadda ghadi twejed l linge dyal l étage kamel.",
      "Mme Leroy said he will prepare laundry for the whole floor."
    ),
  ],
  keyPhrases: [
    k("Je trie le linge blanc et les couleurs.", "Je trie le blanc et les couleurs.", "Kantrier l linge lbyed w les couleurs.", "I sort white laundry and colours."),
    k("Il ne faut pas mélanger les couleurs.", "Faut pas mélanger les couleurs, hein.", "Ma khassch nkhllet les couleurs.", "You mustn't mix the colours."),
    k("La machine est pleine, je vais la lancer.", "La machine est pleine, je la lance.", "Machine 3amra, ghadi nbedaha.", "The machine is full, I'll start it."),
    k("Je repasse les serviettes propres.", "Je repasse les serviettes, là.", "Kanrepassi serviettes n9iyin.", "I'm ironing the clean towels."),
    k("Où est le sac de linge sale ?", "Le sac de linge sale, il est où ?", "Fin kayn sac dyal linge weskh ?", "Where is the dirty laundry bag?"),
    k("Le linge est prêt pour l'étage.", "Le linge, c'est prêt pour l'étage.", "L linge wajed l l étage.", "The laundry is ready for the floor."),
  ],
  vocab: [
    v("le linge", "l linge / hwaij w draps", "the laundry / linen", "Les draps, serviettes et vêtements à laver."),
    v("la buanderie", "buanderie / bit l ghsil", "the laundry room", "La pièce avec les machines à laver."),
    v("la machine à laver", "machine dyal ghsil", "the washing machine", "La machine qui lave le linge."),
    v("trier", "ytrier / yferre9", "to sort", "Séparer le blanc et les couleurs.", "verbe"),
    v("repasser", "yrepassi / ykwi", "to iron", "Rendre le tissu lisse avec un fer chaud.", "verbe"),
    v("le sac", "sac / chanta kbira", "the bag", "On met le linge sale dedans."),
    v("blanc", "byed", "white", "La couleur de la neige.", "adjectif"),
    v("la couleur", "loun", "the colour", "Rouge, bleu, vert sont des couleurs."),
    v("mélanger", "ykhllet", "to mix", "Mettre ensemble des choses différentes.", "verbe"),
    v("l'étage", "l étage / taba9", "the floor (of a building)", "Le niveau dans un bâtiment."),
    v("laver", "yghsel", "to wash", "Nettoyer avec de l'eau.", "verbe"),
    v("plein", "3amer", "full", "Il n'y a plus de place.", "adjectif"),
  ],
  grammar: {
    title: "Il faut / il ne faut pas + infinitif",
    note: tri(
      "\"Il ne faut pas mélanger\" = ma khassch tkhllet. F l oral: \"faut pas mélanger\". Tari9a sahla bach tgoul règle f lkhedma.",
      "\"Il ne faut pas mélanger\" = you mustn't mix. Orally: \"faut pas mélanger\". An easy way to state a work rule.",
      "« Il ne faut pas mélanger » dit une règle. À l'oral : « faut pas mélanger »."
    ),
    linkView: "oral",
  },
  tenses: [
    t("a envoyé", "passeCompose", "envoyer", "elle"),
    t("lavait", "imparfait", "laver", "il"),
    t("tournaient", "imparfait", "tourner", "elles"),
    t("a trié", "passeCompose", "trier", "il"),
    t("deviendra", "futurSimple", "devenir", "il"),
    t("je mettais", "imparfait", "mettre", "je"),
    t("a repassé", "passeCompose", "repasser", "il"),
    t("vous préparerez", "futurSimple", "préparer", "vous"),
    t("tu ne dois pas", "present", "devoir", "tu"),
    t("je sais", "present", "savoir", "je"),
  ],
  expressions: [
    { text: "linge blanc", darija: "linge byed", english: "white laundry", defFr: "Les draps et serviettes blancs." },
    { text: "linge sale", darija: "linge weskh", english: "dirty laundry", defFr: "Le linge déjà utilisé, à laver." },
    { text: "chemise rouge", darija: "chemise hamra", english: "red shirt", defFr: "Une chemise de couleur rouge, pas blanche." },
  ],
  extension: {
    line: "Si Amine n'avait pas vu la chemise rouge à temps, tout le linge de l'étage serait devenu rose.",
    question: "Qu'est-ce qui se serait passé sans Amine ?",
    answerHint: tri(
      "L linge kamel ghadi ywelli rose.",
      "All the laundry would have turned pink.",
      "Tout le linge serait devenu rose."
    ),
  },
};

const hotelCh4: Chapter = {
  id: "hotel-client-demande",
  seasonId: "saison-hotel",
  n: 4,
  titleFr: "Un client demande quelque chose",
  titleDarija: "Client kaytleb chi haja",
  titleEn: "A guest asks for something",
  emoji: "🔔",
  scene: tri(
    "Client kaytleb serviette zayda w petit déjeuner. Amine kayjaweb b \"vous\" w b adab.",
    "A guest asks for an extra towel and breakfast. Amine answers politely with \"vous\".",
    "Un client demande une serviette en plus et le petit déjeuner. Amine répond avec « vous », poliment."
  ),
  paragraphs: [
    "Jeudi matin, Amine nettoyait le couloir quand une cliente est sortie de la chambre 312. Avant, il avait peur de parler aux clients. Maintenant, il souriait et il disait bonjour avec confiance.",
    "La cliente a dit : « Excusez-moi, vous pouvez me donner une serviette en plus, s'il vous plaît ? » Amine a répondu : « Bien sûr madame, je vous apporte ça tout de suite. » Il est allé chercher une grande serviette propre sur le chariot.",
    "Ensuite, la cliente a demandé : « Le petit déjeuner, c'est à quelle heure ? » Amine a expliqué : « De sept heures à dix heures, au rez-de-chaussée. Demain, vous trouverez aussi des croissants chauds. » La cliente était contente.",
    "Le soir, Khaoula a téléphoné à Amine. « Alors, les clients, ça va ? » Amine a ri : « Aujourd'hui, j'ai parlé avec une cliente sans stress. La prochaine fois, je serai encore plus à l'aise. »",
  ],
  dialogue: [
    {
      speaker: "La cliente",
      formal: "Excusez-moi, vous pouvez me donner une serviette en plus ?",
      oral: "Excusez-moi, vous auriez une serviette en plus, par hasard ?",
      darija: "Smeh liya, t9der t3tini serviette zayda ?",
      english: "Excuse me, could you give me an extra towel?",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Bien sûr madame, je vous apporte ça tout de suite.",
      oral: "Bien sûr madame, je vous apporte ça de suite.",
      darija: "Bien sûr madame, ghadi njibha lik daba.",
      english: "Of course madam, I'll bring it right away.",
      register: REG_CLIENT,
    },
    {
      speaker: "La cliente",
      formal: "Merci beaucoup. Le petit déjeuner est servi jusqu'à quelle heure ?",
      oral: "Merci ! Et le petit déj, c'est jusqu'à quelle heure ?",
      darija: "Choukran bezzaf. Petit déjeuner htal achmen sa3a ?",
      english: "Thank you very much. Until what time is breakfast served?",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Jusqu'à dix heures, madame, au rez-de-chaussée, près de la réception.",
      oral: "Jusqu'à dix heures, madame, en bas, près de la réception.",
      darija: "Htal l3echra madame, lteht, 9rib mn réception.",
      english: "Until ten o'clock, madam, on the ground floor, near reception.",
      register: REG_CLIENT,
    },
  ],
  decisions: [
    {
      promptFr: "La cliente demande une serviette en plus. Amine répond comment ?",
      prompt: tri(
        "Cliente katleb serviette zayda. Amine ach kayjaweb ?",
        "The guest asks for an extra towel. How does Amine reply?",
        "La cliente demande une serviette en plus. Amine répond comment ?"
      ),
      options: [
        {
          text: "« Bien sûr madame, je vous apporte ça tout de suite. »",
          outcome: tri(
            "Parfait : \"vous\", \"madame\", w jawab sari3.",
            "Perfect: \"vous\", \"madame\", and a quick answer.",
            "Parfait : « vous », « madame », réponse rapide."
          ),
          good: true,
        },
        {
          text: "« Ouais, attends deux minutes. »",
          outcome: tri(
            "Hada oral dyal shab, machi m3a cliente.",
            "That's friend-talk, not for a guest.",
            "C'est l'oral des amis, pas pour une cliente."
          ),
        },
        {
          text: "« Non, une serviette, c'est assez. »",
          outcome: tri(
            "Cliente ghadi tz3ef w ghadi tchteki l réception.",
            "The guest will be annoyed and complain to reception.",
            "La cliente sera fâchée et se plaindra à la réception."
          ),
        },
      ],
    },
    {
      promptFr: "Amine ne connaît pas l'heure du petit déjeuner. Il fait quoi ?",
      prompt: tri(
        "Amine ma 3refch sa3a dyal petit déjeuner. Ach ydir ?",
        "Amine doesn't know the breakfast time. What does he do?",
        "Amine ne connaît pas l'heure du petit déjeuner. Que fait-il ?"
      ),
      options: [
        {
          text: "« Un instant madame, je demande à la réception. »",
          outcome: tri(
            "Sahih ! Ahsan ygoul ghadi ysewwel, machi ygoul ghalat.",
            "Right! Better to ask than to give wrong information.",
            "Bonne idée ! Mieux vaut demander que donner une fausse info."
          ),
          good: true,
        },
        {
          text: "Il invente une heure au hasard.",
          outcome: tri(
            "Cliente ghadi tji f wa9t ghalat w ghadi tz3ef.",
            "The guest will come at the wrong time and be angry.",
            "La cliente viendra à la mauvaise heure."
          ),
        },
        {
          text: "Il part sans répondre.",
          outcome: tri(
            "Machi professionnel. Dima jaweb, hata b \"un instant\".",
            "Not professional. Always answer, even with \"one moment\".",
            "Pas professionnel. Réponds toujours, même « un instant »."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "La cliente",
    npcLine: "Bonjour, vous pouvez me donner un oreiller en plus, s'il vous plaît ?",
    prompt: tri(
      "Jaweb cliente b adab: goul bien sûr madame w ghadi tjibo daba.",
      "Answer the guest politely: say of course madam, you'll bring it now.",
      "Réponds poliment : bien sûr madame, tu l'apportes tout de suite."
    ),
    keywordGroups: [
      ["bien sur", "avec plaisir", "oui madame"],
      ["madame"],
      ["oreiller"],
      ["tout de suite", "de suite", "je vous apporte", "je vous l'apporte"],
    ],
    tenseMarkers: ["je vous apporte", "je vais", "tout de suite"],
    polite: "vous",
    modelFormal: "Bien sûr madame, je vous apporte un oreiller tout de suite.",
    modelOral: "Bien sûr madame, je vous apporte ça de suite.",
    correction: tri(
      "M3a cliente: \"bien sûr madame\" + \"je vous apporte\". Jamais \"ouais\".",
      "With a guest: \"bien sûr madame\" + \"je vous apporte\". Never \"ouais\".",
      "Avec une cliente : « bien sûr madame » + « je vous apporte ». Jamais « ouais »."
    ),
  },
  questions: [
    q(
      "Qu'est-ce que la cliente demande d'abord ?",
      ["Une serviette en plus", "Un taxi", "Une chambre plus grande"],
      0,
      "Tlebat serviette zayda l chambre 312.",
      "She asked for an extra towel for room 312."
    ),
    q(
      "Le petit déjeuner est servi jusqu'à quelle heure ?",
      ["Huit heures", "Dix heures", "Midi"],
      1,
      "Mn seb3a l l3echra, f rez-de-chaussée.",
      "From seven to ten, on the ground floor."
    ),
    q(
      "Comment Amine parlait aux clients avant ?",
      ["Il avait peur", "Il chantait", "Il ne disait rien"],
      0,
      "9bel kan kaykhaf yehder m3a les clients.",
      "Before, he was afraid to talk to guests."
    ),
    q(
      "Qui a téléphoné à Amine le soir ?",
      ["Mme Leroy", "Yassine", "Khaoula"],
      2,
      "Khaoula 3eytet lih w sewelato 3la les clients.",
      "Khaoula called him and asked about the guests."
    ),
  ],
  keyPhrases: [
    k("Bien sûr madame, je vous apporte ça tout de suite.", "Bien sûr madame, de suite.", "Bien sûr madame, ghadi njibo daba.", "Of course madam, I'll bring it right away."),
    k("Excusez-moi, je peux vous aider ?", "Je peux vous aider, madame ?", "Smeh liya, n9der n3awnek ?", "Excuse me, can I help you?"),
    k("Le petit déjeuner est de sept heures à dix heures.", "Le petit déj, c'est sept heures, dix heures.", "Petit déjeuner mn seb3a l l3echra.", "Breakfast is from seven to ten."),
    k("C'est au rez-de-chaussée, près de la réception.", "C'est en bas, près de la réception.", "Lteht, 9rib mn réception.", "It's on the ground floor, near reception."),
    k("Un instant, je demande à la réception.", "Un instant, je demande en bas.", "D9i9a, ghadi nsewwel réception.", "One moment, I'll ask reception."),
    k("Avec plaisir, monsieur. Bonne journée !", "Avec plaisir ! Bonne journée, monsieur !", "B koul farah monsieur, nhar zwin !", "With pleasure, sir. Have a good day!"),
  ],
  vocab: [
    v("le client / la cliente", "client / cliente", "the guest / customer", "La personne qui dort à l'hôtel."),
    v("en plus", "zayed / en plus", "extra / in addition", "Une chose de plus, en supplément.", "expression"),
    v("le petit déjeuner", "petit déjeuner / ftour", "breakfast", "Le repas du matin."),
    v("le couloir", "couloir / mamarr", "the corridor", "Le passage entre les chambres."),
    v("le rez-de-chaussée", "rez-de-chaussée / lteht", "the ground floor", "Le niveau de l'entrée du bâtiment."),
    v("la réception", "réception / isti9bal", "reception / front desk", "L'endroit où on accueille les clients."),
    v("apporter", "yjib", "to bring", "Donner une chose à quelqu'un.", "verbe"),
    v("tout de suite", "daba daba", "right away", "Maintenant, sans attendre.", "adverbe"),
    v("la confiance", "ti9a", "confidence", "Croire qu'on peut le faire."),
    v("à l'aise", "mertah", "comfortable / at ease", "Calme, sans stress.", "expression"),
    v("servi", "kayte9eddem (repas)", "served", "Le repas est prêt pour les clients.", "adjectif"),
    v("le croissant", "croissant", "the croissant", "Le petit pain français du matin."),
  ],
  grammar: {
    title: "Vous pouvez… ? : demander poliment",
    note: tri(
      "M3a client: \"Vous pouvez me donner… ?\" + \"s'il vous plaît\". Hadi tari9a polie, machi \"donne-moi\".",
      "With a guest: \"Vous pouvez me donner…?\" + \"s'il vous plaît\". Polite, not \"donne-moi\".",
      "Avec un client : « Vous pouvez me donner… ? » + « s'il vous plaît ». C'est poli."
    ),
    linkView: "grammar",
  },
  tenses: [
    t("nettoyait", "imparfait", "nettoyer", "il"),
    t("est sortie", "passeCompose", "sortir", "elle"),
    t("avait peur", "imparfait", "avoir", "il"),
    t("a répondu", "passeCompose", "répondre", "il"),
    t("je vous apporte", "present", "apporter", "je"),
    t("vous trouverez", "futurSimple", "trouver", "vous"),
    t("a téléphoné", "passeCompose", "téléphoner", "elle"),
    t("je serai", "futurSimple", "être", "je"),
    t("vous pouvez", "present", "pouvoir", "vous"),
    t("souriait", "imparfait", "sourire", "il"),
  ],
  expressions: [
    { text: "serviette en plus", darija: "serviette zayda", english: "extra towel", defFr: "Une serviette de plus, en supplément." },
    { text: "petit déjeuner", darija: "ftour", english: "breakfast", defFr: "Le repas du matin." },
    { text: "tout de suite", darija: "daba daba", english: "right away", defFr: "Maintenant, sans attendre." },
  ],
  extension: {
    line: "Plus Amine parle aux clients, plus il prend confiance, même si certaines demandes restent compliquées.",
    question: "Pourquoi Amine prend-il confiance ?",
    answerHint: tri(
      "Hit kayehder m3a les clients bezzaf.",
      "Because he talks to guests often.",
      "Parce qu'il parle souvent aux clients."
    ),
  },
};

const hotelCh5: Chapter = {
  id: "hotel-controle-gouvernante",
  seasonId: "saison-hotel",
  n: 5,
  titleFr: "Le contrôle de Mme Leroy",
  titleDarija: "Contrôle dyal Mme Leroy",
  titleEn: "Mme Leroy's inspection",
  emoji: "🔍",
  scene: tri(
    "Mme Leroy katverifi les chambres dyal Amine, détail b détail. Stress w feedback !",
    "Mme Leroy inspects Amine's rooms, detail by detail. Stress and feedback!",
    "Mme Leroy vérifie les chambres d'Amine, détail par détail. Stress et retour !"
  ),
  paragraphs: [
    "Vendredi, Mme Leroy a fait le contrôle des chambres d'Amine. Avant, quand un chef le regardait, Amine stressait beaucoup. Cette fois, il a respiré calmement et il a suivi la gouvernante dans la chambre 204.",
    "Mme Leroy a regardé partout : le lit, la salle de bain, les verres et même sous le lit. « Le lit est beau, a-t-elle dit, mais il manque un savon et le miroir n'est pas parfait. » Amine a noté tout dans son carnet.",
    "Dans la chambre suivante, tout était propre et rangé. Mme Leroy a souri : « Là, c'est excellent. Vous progressez vite, Amine. » Amine a senti la fierté monter, comme un petit soleil dans la poitrine.",
    "« La semaine prochaine, vous travaillerez seul sur tout l'étage », a annoncé Mme Leroy. Amine a répondu : « Merci madame, je ferai de mon mieux. » Le soir, il a raconté la bonne nouvelle à Yassine et Khaoula.",
  ],
  dialogue: [
    {
      speaker: "Mme Leroy",
      formal: "Amine, je vais contrôler vos chambres, vous venez avec moi ?",
      oral: "Amine, je contrôle vos chambres, vous venez avec moi ?",
      darija: "Amine, ghadi nverifi les chambres dyalek, ghadi tji m3aya ?",
      english: "Amine, I'm going to inspect your rooms, will you come with me?",
      register: REG_CHEF,
    },
    {
      speaker: "Amine",
      formal: "Oui madame, je vous suis. J'ai fini les six chambres.",
      oral: "Oui madame, je vous suis, les six chambres sont finies.",
      darija: "Ah madame, ghadi nteb3ek. Salit setta dyal chambres.",
      english: "Yes madam, I'll follow you. I finished the six rooms.",
      register: REG_CHEF,
    },
    {
      speaker: "Mme Leroy",
      formal: "Le lit est beau, mais il manque un savon dans la salle de bain.",
      oral: "Le lit, très bien, mais il manque un savon, là.",
      darija: "Lit zwin, walakin na9es saboun f salle de bain.",
      english: "The bed is nice, but a soap is missing in the bathroom.",
      register: REG_CHEF,
    },
    {
      speaker: "Amine",
      formal: "Pardon madame, je vais l'ajouter tout de suite, merci pour le retour.",
      oral: "Pardon madame, je l'ajoute de suite, merci.",
      darija: "Smeh liya madame, ghadi nzido daba, choukran 3la retour.",
      english: "Sorry madam, I'll add it right away, thank you for the feedback.",
      register: REG_CHEF,
    },
  ],
  decisions: [
    {
      promptFr: "Mme Leroy dit qu'il manque un savon. Amine réagit comment ?",
      prompt: tri(
        "Mme Leroy galet na9es saboun. Amine ach kaydir ?",
        "Mme Leroy says a soap is missing. How does Amine react?",
        "Mme Leroy dit qu'il manque un savon. Amine réagit comment ?"
      ),
      options: [
        {
          text: "« Pardon madame, je l'ajoute tout de suite. »",
          outcome: tri(
            "Parfait : kay9bel l feedback w kaysselleh daba.",
            "Perfect: he accepts feedback and fixes it now.",
            "Parfait : il accepte le retour et corrige tout de suite."
          ),
          good: true,
        },
        {
          text: "« Ce n'est pas vrai, j'ai tout fait ! »",
          outcome: tri(
            "Ma tjawebch la chef b had tari9a. Chouf b 3inik awal.",
            "Don't answer the boss like that. Look with your own eyes first.",
            "Ne réponds pas comme ça à la chef. Regarde d'abord."
          ),
        },
        {
          text: "Il pleure et il veut partir.",
          outcome: tri(
            "Feedback machi attaque. Howa bach tt3allem.",
            "Feedback is not an attack. It's how you learn.",
            "Un retour n'est pas une attaque, c'est pour apprendre."
          ),
        },
      ],
    },
    {
      promptFr: "Mme Leroy propose tout l'étage seul la semaine prochaine. Amine dit quoi ?",
      prompt: tri(
        "Mme Leroy 9tarhet l étage kamel bouhdo simana jaya. Amine ach ygoul ?",
        "Mme Leroy offers him the whole floor alone next week. What does Amine say?",
        "Mme Leroy propose tout l'étage seul. Amine dit quoi ?"
      ),
      options: [
        {
          text: "« Merci madame, je ferai de mon mieux. »",
          outcome: tri(
            "Zwin : choukran + wa3d wadah, b \"vous\".",
            "Great: thanks + a clear promise, with \"vous\".",
            "Bien : merci et une promesse claire, avec « vous »."
          ),
          good: true,
        },
        {
          text: "« Non, c'est trop, je veux Yassine avec moi. »",
          outcome: tri(
            "Y9der ygoul stress, walakin ygoulha b tari9a positive.",
            "He can say he's stressed, but in a positive way.",
            "Il peut dire son stress, mais positivement."
          ),
        },
        {
          text: "« Ouais, facile, t'inquiète. »",
          outcome: tri(
            "Oral dyal shab m3a la chef = ghalat.",
            "Friend-talk with the boss is a mistake.",
            "L'oral des amis avec la chef, c'est une erreur."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Mme Leroy",
    npcLine: "Amine, le miroir de la 204 n'est pas parfait.",
    prompt: tri(
      "Jaweb b adab: a3tader w goul ghadi tnedfo daba.",
      "Answer politely: apologise and say you'll clean it now.",
      "Réponds poliment : excuse-toi et dis que tu le nettoies tout de suite."
    ),
    keywordGroups: [
      ["pardon", "desole", "excusez-moi"],
      ["madame"],
      ["miroir"],
      ["tout de suite", "de suite", "je vais le nettoyer", "je le nettoie"],
    ],
    tenseMarkers: ["je vais", "je le nettoie", "tout de suite"],
    polite: "vous",
    modelFormal: "Pardon madame, je vais nettoyer le miroir tout de suite.",
    modelOral: "Pardon madame, je nettoie le miroir de suite.",
    correction: tri(
      "\"Pardon madame\" + action daba = feedback kaywelli sahla.",
      "\"Pardon madame\" + immediate action makes feedback easy.",
      "« Pardon madame » + action immédiate : le retour devient facile."
    ),
  },
  questions: [
    q(
      "Qu'est-ce qui manquait dans la chambre 204 ?",
      ["Un savon", "Un lit", "Une fenêtre"],
      0,
      "Na9es saboun w l miroir machi parfait.",
      "A soap was missing and the mirror wasn't perfect."
    ),
    q(
      "Comment était la chambre suivante ?",
      ["Sale et en désordre", "Propre et rangée", "Fermée"],
      1,
      "Kant n9iya w mretteba, Mme Leroy galet excellent.",
      "It was clean and tidy; Mme Leroy said excellent."
    ),
    q(
      "Qu'est-ce qu'Amine a fait avec les remarques ?",
      ["Il les a notées dans son carnet", "Il les a oubliées", "Il a ri"],
      0,
      "Kteb kolchi f carnet dyalo bach ma ynsach.",
      "He wrote everything in his notebook so as not to forget."
    ),
    q(
      "Qu'est-ce qu'Amine fera la semaine prochaine ?",
      ["Il travaillera seul sur tout l'étage", "Il changera d'hôtel", "Il prendra des vacances"],
      0,
      "Ghadi yekhdem bouhdo 3la l étage kamel.",
      "He will work alone on the whole floor."
    ),
  ],
  keyPhrases: [
    k("Pardon madame, je corrige ça tout de suite.", "Pardon madame, je corrige de suite.", "Smeh liya madame, ghadi nselleh daba.", "Sorry madam, I'll fix that right away."),
    k("Merci pour le retour, je note tout.", "Merci, je note tout.", "Choukran 3la retour, ghadi nkteb kolchi.", "Thanks for the feedback, I'll note everything."),
    k("Vous pouvez vérifier la chambre, elle est prête.", "Vous pouvez vérifier, c'est prêt.", "T9der tverifi la chambre, hiya wajda.", "You can check the room, it's ready."),
    k("Je ferai de mon mieux, madame.", "Je ferai de mon mieux, promis.", "Ghadi ndir ahsan ma 3ndi madame.", "I'll do my best, madam."),
    k("Il manque un savon, je vais l'ajouter.", "Il manque un savon, je l'ajoute.", "Na9es saboun, ghadi nzido.", "A soap is missing, I'll add it."),
    k("Je progresse chaque jour, merci pour l'aide.", "Je progresse tous les jours.", "Kant9eddem kol nhar, choukran 3la l mousa3ada.", "I improve every day, thanks for the help."),
  ],
  vocab: [
    v("le contrôle", "contrôle / vérification", "the inspection / check", "Quand le chef regarde si tout est bien."),
    v("le détail", "détail / tafsil sghir", "the detail", "Une petite chose importante."),
    v("le miroir", "miroir / mraya", "the mirror", "On voit son visage dedans."),
    v("le carnet", "carnet / daftar sghir", "the notebook", "Un petit cahier pour écrire des notes."),
    v("noter", "ykteb note", "to note down", "Écrire pour ne pas oublier.", "verbe"),
    v("rangé", "mretteb", "tidy", "Tout est à sa place.", "adjectif"),
    v("progresser", "yt9eddem / ywelli ahsan", "to improve / progress", "Devenir meilleur avec le temps.", "verbe"),
    v("le retour", "retour / feedback", "feedback", "Ce que le chef dit sur ton travail."),
    v("ajouter", "yzid", "to add", "Mettre une chose de plus.", "verbe"),
    v("la fierté", "fakhr", "pride", "Le sentiment quand on fait bien son travail."),
    v("suivre", "ytebbe3", "to follow", "Aller derrière quelqu'un.", "verbe"),
    v("parfait", "parfait / kamel", "perfect", "Sans erreur, très bien.", "adjectif"),
  ],
  grammar: {
    title: "Il manque + nom : dire ce qui n'est pas là",
    note: tri(
      "\"Il manque un savon\" = na9es saboun. Tari9a mohimma f housekeeping w f magasin.",
      "\"Il manque un savon\" = a soap is missing. Key phrase in housekeeping and shops.",
      "« Il manque un savon » : la chose n'est pas là. Très utile au travail."
    ),
    linkView: "grammar",
  },
  tenses: [
    t("a fait le contrôle", "passeCompose", "faire", "elle"),
    t("stressait", "imparfait", "stresser", "il"),
    t("a respiré", "passeCompose", "respirer", "il"),
    t("il manque", "present", "manquer", "il"),
    t("a noté", "passeCompose", "noter", "il"),
    t("était propre", "imparfait", "être", "elle (la chambre)"),
    t("vous progressez", "present", "progresser", "vous"),
    t("vous travaillerez", "futurSimple", "travailler", "vous"),
    t("je ferai", "futurSimple", "faire", "je"),
    t("je vais contrôler", "present", "aller + infinitif", "je"),
  ],
  expressions: [
    { text: "de mon mieux", darija: "ndir ahsan ma 3ndi", english: "to do my best", defFr: "Essayer très fort, donner le meilleur." },
    { text: "tout l'étage", darija: "l étage kamel", english: "the whole floor", defFr: "Toutes les chambres de l'étage." },
    { text: "salle de bain", darija: "hammam", english: "bathroom", defFr: "La pièce avec la douche." },
  ],
  extension: {
    line: "Au lieu de se vexer, Amine a pris les remarques de Mme Leroy comme des conseils pour progresser plus vite.",
    question: "Comment Amine voit-il les remarques de Mme Leroy ?",
    answerHint: tri(
      "Kaychoufhom conseils bach yt9eddem, machi attaque.",
      "He sees them as advice to improve, not an attack.",
      "Il les voit comme des conseils pour progresser."
    ),
  },
};

const hotelCh6: Chapter = {
  id: "hotel-objet-perdu-fuite",
  seasonId: "saison-hotel",
  n: 6,
  titleFr: "Passeport perdu et fuite d'eau",
  titleDarija: "Passeport mnsiy w fuite dyal lma",
  titleEn: "Lost passport and a water leak",
  emoji: "💧",
  scene: tri(
    "Nhar m3emmer: client nsa passeport, w fuite dyal lma f chambre. Amine khasso yreacti b zerba !",
    "A busy day: a guest forgot his passport, and there's a water leak. Amine must react fast!",
    "Journée pleine : un client a oublié son passeport, et il y a une fuite d'eau. Amine doit réagir vite !"
  ),
  paragraphs: [
    "Samedi, Amine travaillait seul sur l'étage quand il a trouvé un passeport sous l'oreiller de la chambre 208. Le client était déjà parti. Amine a pris le passeport et il a couru à la réception.",
    "La réceptionniste a appelé le client tout de suite. Le client était à la gare et il stressait beaucoup. « Merci ! Je reviendrai chercher mon passeport dans une heure », a-t-il dit, soulagé.",
    "Ensuite, dans la chambre 210, Amine a vu de l'eau par terre : une fuite sous le lavabo. Il a fermé l'eau, il a mis des serviettes par terre et il a appelé Mme Leroy. « Vous avez bien réagi », elle a dit.",
    "Le soir, le client est revenu avec des chocolats pour Amine. Khaoula a ri au téléphone : « Passeport, fuite d'eau… Amine, tu es un héros d'hôtel maintenant ! » Amine a souri : demain sera peut-être plus calme.",
  ],
  dialogue: [
    {
      speaker: "Amine",
      formal: "Madame, j'ai trouvé un passeport dans la chambre 208.",
      oral: "Madame, j'ai trouvé un passeport dans la 208, là.",
      darija: "Madame, l9it passeport f chambre 208.",
      english: "Madam, I found a passport in room 208.",
      register: REG_CHEF,
    },
    {
      speaker: "La réceptionniste",
      formal: "Merci Amine, je vais appeler le client tout de suite.",
      oral: "Merci Amine, j'appelle le client de suite.",
      darija: "Choukran Amine, ghadi n3eyyet l client daba.",
      english: "Thank you Amine, I'll call the guest right away.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "Il y a aussi une fuite d'eau dans la chambre 210, sous le lavabo.",
      oral: "Y'a aussi une fuite d'eau dans la 210, sous le lavabo.",
      darija: "Kayna hta fuite dyal lma f chambre 210, teht lavabo.",
      english: "There's also a water leak in room 210, under the sink.",
      register: REG_CHEF,
    },
    {
      speaker: "Mme Leroy",
      formal: "Vous avez bien réagi, Amine. Le technicien viendra dans dix minutes.",
      oral: "Vous avez bien réagi, Amine. Le technicien arrive dans dix minutes.",
      darija: "Reactiti mzyan Amine. Technicien ghadi yji f 3echr d9aye9.",
      english: "You reacted well, Amine. The technician will come in ten minutes.",
      register: REG_CHEF,
    },
  ],
  decisions: [
    {
      promptFr: "Amine trouve un passeport dans une chambre. Il fait quoi ?",
      prompt: tri(
        "Amine l9a passeport f chambre. Ach ydir ?",
        "Amine finds a passport in a room. What does he do?",
        "Amine trouve un passeport. Que fait-il ?"
      ),
      options: [
        {
          text: "Il l'apporte tout de suite à la réception.",
          outcome: tri(
            "Sahih ! Réception kat3eyyet l client w howa kayertah.",
            "Right! Reception calls the guest and he is relieved.",
            "Bonne idée ! La réception appelle le client."
          ),
          good: true,
        },
        {
          text: "Il le garde dans sa poche pour plus tard.",
          outcome: tri(
            "Khatar: passeport mohimm, client ghadi ystress bezzaf.",
            "Dangerous: a passport is important, the guest will stress.",
            "Dangereux : un passeport est important."
          ),
        },
        {
          text: "Il le jette à la poubelle.",
          outcome: tri(
            "Jamais ! Objet perdu dima l réception.",
            "Never! Lost property always goes to reception.",
            "Jamais ! Un objet perdu va toujours à la réception."
          ),
        },
      ],
    },
    {
      promptFr: "Il y a une fuite d'eau sous le lavabo. Amine fait quoi d'abord ?",
      prompt: tri(
        "Kayna fuite dyal lma teht lavabo. Amine ach ydir awal ?",
        "There's a water leak under the sink. What does Amine do first?",
        "Il y a une fuite d'eau. Amine fait quoi d'abord ?"
      ),
      options: [
        {
          text: "Il ferme l'eau et il appelle Mme Leroy.",
          outcome: tri(
            "Parfait : kaywa9ef lma w kay3lem la chef.",
            "Perfect: he stops the water and warns the boss.",
            "Parfait : il arrête l'eau et prévient la chef."
          ),
          good: true,
        },
        {
          text: "Il continue à nettoyer les autres chambres.",
          outcome: tri(
            "Lma ghadi ykber w ghadi ykhsser la chambre.",
            "The water will spread and damage the room.",
            "L'eau va grandir et abîmer la chambre."
          ),
        },
        {
          text: "Il essaie de réparer tout seul avec du scotch.",
          outcome: tri(
            "Machi khedmeto. Technicien howa li kaysselleh.",
            "Not his job. The technician repairs it.",
            "Ce n'est pas son travail. Le technicien répare."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Mme Leroy",
    npcLine: "Amine, qu'est-ce qui se passe dans la chambre 210 ?",
    prompt: tri(
      "Jaweb Mme Leroy: goul kayna fuite dyal lma w sedditi lma.",
      "Answer Mme Leroy: say there's a water leak and you closed the water.",
      "Réponds à Mme Leroy : il y a une fuite et tu as fermé l'eau."
    ),
    keywordGroups: [
      ["fuite"],
      ["eau"],
      ["ferme", "fermer", "j'ai ferme"],
      ["lavabo", "chambre 210", "210"],
    ],
    tenseMarkers: ["j'ai", "il y a", "je vais"],
    polite: "vous",
    modelFormal: "Madame, il y a une fuite d'eau sous le lavabo et j'ai fermé l'eau.",
    modelOral: "Madame, y'a une fuite sous le lavabo, j'ai fermé l'eau.",
    correction: tri(
      "Goul l mochkil + ach derti: \"il y a… et j'ai fermé…\".",
      "Say the problem + what you did: \"il y a… et j'ai fermé…\".",
      "Dis le problème et ton action : « il y a… et j'ai fermé… »."
    ),
  },
  questions: [
    q(
      "Où Amine a trouvé le passeport ?",
      ["Sous l'oreiller de la 208", "Dans le couloir", "À la réception"],
      0,
      "L9ah teht oreiller f chambre 208.",
      "He found it under the pillow in room 208."
    ),
    q(
      "Où était le client quand la réception a appelé ?",
      ["À l'hôtel", "À la gare", "Au restaurant"],
      1,
      "Kan f la gare w kan stressé bezzaf.",
      "He was at the station and very stressed."
    ),
    q(
      "Qu'est-ce qu'Amine a fait pour la fuite ?",
      ["Il a fermé l'eau et appelé Mme Leroy", "Il a dormi", "Il a réparé avec du scotch"],
      0,
      "Sedd lma, dar serviettes f lard w 3eyyet l Mme Leroy.",
      "He closed the water, put towels down and called Mme Leroy."
    ),
    q(
      "Qu'est-ce que le client a apporté le soir ?",
      ["Des fleurs", "Des chocolats", "Un passeport"],
      1,
      "Jab chocolats l Amine bach ychokro.",
      "He brought chocolates to thank Amine."
    ),
  ],
  keyPhrases: [
    k("J'ai trouvé un objet perdu dans la chambre.", "J'ai trouvé un objet perdu dans la chambre, là.", "L9it objet mnsiy f la chambre.", "I found a lost item in the room."),
    k("Il y a une fuite d'eau sous le lavabo.", "Y'a une fuite sous le lavabo.", "Kayna fuite dyal lma teht lavabo.", "There's a water leak under the sink."),
    k("J'ai fermé l'eau, le technicien peut venir.", "C'est bon, j'ai coupé l'eau, le technicien peut monter.", "Sedditt lma, technicien y9der yji.", "I closed the water, the technician can come."),
    k("Le client a oublié son passeport.", "Le client, il a oublié son passeport.", "Client nsa passeport dyalo.", "The guest forgot his passport."),
    k("Je vais prévenir la réception tout de suite.", "Je préviens la réception de suite.", "Ghadi n3lem réception daba.", "I'll inform reception right away."),
    k("Ne vous inquiétez pas, on va trouver une solution.", "T'inquiète pas, on trouve une solution.", "Ma t9elle9ch, ghadi nl9aw hal.", "Don't worry, we'll find a solution."),
  ],
  vocab: [
    v("le passeport", "passeport / jawaz safar", "the passport", "Le document pour voyager dans un autre pays."),
    v("l'objet perdu", "objet mnsiy / daye3", "the lost item", "Une chose oubliée par un client."),
    v("la fuite d'eau", "fuite dyal lma", "the water leak", "L'eau qui sort d'un tuyau cassé."),
    v("le lavabo", "lavabo / maghsala", "the sink", "On se lave les mains dedans."),
    v("fermer", "ysedd", "to close / turn off", "Arrêter l'eau ou fermer une porte.", "verbe"),
    v("le technicien", "technicien / ti9ni", "the technician", "La personne qui répare les machines et les fuites."),
    v("oublier", "ynsa", "to forget", "Ne pas se rappeler, laisser une chose.", "verbe"),
    v("la gare", "la gare / mahattat train", "the train station", "L'endroit où on prend le train."),
    v("soulagé", "mertah / soulagé", "relieved", "Content parce que le problème est fini.", "adjectif"),
    v("réagir", "yreacti / yjawb b zerba", "to react", "Faire quelque chose vite face à un problème.", "verbe"),
    v("prévenir", "y3lem", "to inform / warn", "Dire une information importante à quelqu'un.", "verbe"),
    v("par terre", "f lard", "on the floor", "Sur le sol.", "expression"),
  ],
  grammar: {
    title: "J'ai trouvé / j'ai fermé : raconter un problème au passé composé",
    note: tri(
      "Bach t3awed mochkil tsala: passé composé. \"J'ai trouvé\", \"j'ai fermé\", \"vous avez bien réagi\".",
      "To report a finished problem: passé composé. \"J'ai trouvé\", \"j'ai fermé\", \"vous avez bien réagi\".",
      "Pour raconter un problème fini : le passé composé, « j'ai trouvé », « j'ai fermé »."
    ),
    linkView: "verbs",
  },
  tenses: [
    t("travaillait", "imparfait", "travailler", "il"),
    t("a trouvé", "passeCompose", "trouver", "il"),
    t("il y a", "present", "avoir (il y a)", "il"),
    t("a couru", "passeCompose", "courir", "il"),
    t("stressait", "imparfait", "stresser", "il"),
    t("je reviendrai", "futurSimple", "revenir", "je"),
    t("a fermé", "passeCompose", "fermer", "il"),
    t("vous avez bien réagi", "passeCompose", "réagir", "vous"),
    t("viendra", "futurSimple", "venir", "il"),
    t("j'ai trouvé", "passeCompose", "trouver", "je"),
  ],
  expressions: [
    { text: "fuite d'eau", darija: "fuite dyal lma", english: "water leak", defFr: "L'eau qui sort d'un tuyau cassé." },
    { text: "par terre", darija: "f lard", english: "on the floor", defFr: "Sur le sol." },
    { text: "tout de suite", darija: "daba daba", english: "right away", defFr: "Maintenant, sans attendre." },
  ],
  extension: {
    line: "Grâce à sa réaction rapide, Amine a évité un dégât des eaux bien plus grave dans la chambre 210.",
    question: "Qu'est-ce qu'Amine a évité grâce à sa réaction ?",
    answerHint: tri(
      "Tjenneb mochkil kbir dyal lma f la chambre.",
      "He avoided much worse water damage in the room.",
      "Il a évité un gros dégât des eaux."
    ),
  },
};

const hotelSeason: Season = {
  id: "saison-hotel",
  path: "hotel",
  titleFr: "Saison Hôtel : housekeeping à Paris",
  titleDarija: "Saison l'hôtel : housekeeping f Paris",
  titleEn: "Hotel Season: housekeeping in Paris",
  emoji: "🏨",
  color: "#0f766e",
  characters: ["Amine", "Mme Leroy (gouvernante)", "Yassine (collègue)", "Khaoula (cameo)"],
  chapters: [hotelCh1, hotelCh2, hotelCh3, hotelCh4, hotelCh5, hotelCh6],
};

/* ============================ SAISON RETAIL ============================ */

const retailCh1: Chapter = {
  id: "retail-boulangerie-premier-jour",
  seasonId: "saison-retail",
  n: 1,
  titleFr: "Boulangerie : premier jour",
  titleDarija: "Awel nhar f boulangerie",
  titleEn: "Bakery: first day",
  emoji: "🥐",
  scene: tri(
    "Amine kayebda khedma f boulangerie m3a Sophie la manager. Croissants, baguettes w \"et avec ceci ?\"",
    "Amine starts work in a bakery with Sophie the manager. Croissants, baguettes and \"et avec ceci ?\"",
    "Amine commence à la boulangerie avec Sophie, la manager. Croissants, baguettes et « et avec ceci ? »"
  ),
  paragraphs: [
    "Lundi matin, Amine est arrivé à la boulangerie à six heures. L'odeur du pain chaud remplissait la rue. Avant, il achetait son pain comme client. Aujourd'hui, c'est lui qui servait les clients derrière le comptoir.",
    "Sophie, la manager, lui a montré les croissants, les pains au chocolat et les baguettes. « Tu dis bonjour, tu demandes ce que le client veut, et tu finis par : et avec ceci ? » Amine a répété la phrase dix fois dans sa tête.",
    "La première cliente a demandé : « Une baguette, s'il vous plaît. » Amine a pris la baguette, il l'a mise dans un sachet et il a dit fièrement : « Et avec ceci ? » La cliente a souri : « Un croissant aussi, merci ! »",
    "À midi, Sophie a dit : « Tu t'en sors bien, Amine. Demain, tu serviras les clients tout seul le matin. » Amine a envoyé un message à Khaoula : « Premier jour à la boulangerie, et déjà des clients contents ! »",
  ],
  dialogue: [
    {
      speaker: "Sophie",
      formal: "Bonjour Amine, aujourd'hui tu vas servir les clients avec moi.",
      oral: "Salut Amine, aujourd'hui tu sers les clients avec moi, ok ?",
      darija: "Salam Amine, lyoum ghadi tservi les clients m3aya.",
      english: "Hello Amine, today you'll serve customers with me.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "D'accord Sophie, je dis bonjour et je demande ce qu'ils veulent ?",
      oral: "Ok Sophie, je dis bonjour et je demande ce qu'ils veulent, c'est ça ?",
      darija: "Wakha Sophie, kangoul bonjour w kansewwel ach bghaw ?",
      english: "OK Sophie, I say hello and ask what they want?",
      register: REG_COLLEGUE,
    },
    {
      speaker: "La cliente",
      formal: "Bonjour, je voudrais une baguette et deux croissants, s'il vous plaît.",
      oral: "Bonjour, une baguette et deux croissants, s'il vous plaît.",
      darija: "Salam, bghit baguette w jouj croissants, 3afak.",
      english: "Hello, I'd like a baguette and two croissants, please.",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Bien sûr madame. Et avec ceci, ce sera tout ?",
      oral: "Bien sûr madame. Et avec ceci ?",
      darija: "Bien sûr madame. W m3a hada, safi ?",
      english: "Of course madam. And with this, will that be all?",
      register: REG_CLIENT,
    },
  ],
  decisions: [
    {
      promptFr: "Une cliente entre dans la boulangerie. Amine dit quoi d'abord ?",
      prompt: tri(
        "Cliente dkhlat l boulangerie. Amine ach ygoul awal ?",
        "A customer enters the bakery. What does Amine say first?",
        "Une cliente entre. Amine dit quoi d'abord ?"
      ),
      options: [
        {
          text: "« Bonjour madame, je peux vous aider ? »",
          outcome: tri(
            "Parfait : bonjour + \"vous\" + offre dyal aide.",
            "Perfect: hello + \"vous\" + offer to help.",
            "Parfait : bonjour, « vous », et proposer l'aide."
          ),
          good: true,
        },
        {
          text: "« Salut, tu veux quoi ? »",
          outcome: tri(
            "M3a cliente, machi \"tu\". Dima \"vous\".",
            "With a customer, not \"tu\". Always \"vous\".",
            "Avec une cliente, pas de « tu ». Toujours « vous »."
          ),
        },
        {
          text: "Il regarde son téléphone.",
          outcome: tri(
            "Cliente ghadi temchi l boulangerie okhra.",
            "The customer will go to another bakery.",
            "La cliente ira dans une autre boulangerie."
          ),
        },
      ],
    },
    {
      promptFr: "Amine ne comprend pas la commande d'un client. Il fait quoi ?",
      prompt: tri(
        "Amine ma fhemch commande dyal client. Ach ydir ?",
        "Amine doesn't understand a customer's order. What does he do?",
        "Amine ne comprend pas la commande. Que fait-il ?"
      ),
      options: [
        {
          text: "« Pardon monsieur, vous pouvez répéter, s'il vous plaît ? »",
          outcome: tri(
            "Sahih ! Sewwel b adab, ahsan mn ghalat f commande.",
            "Right! Ask politely, better than a wrong order.",
            "Bonne idée ! Demander poliment, c'est mieux qu'une erreur."
          ),
          good: true,
        },
        {
          text: "Il donne un pain au hasard.",
          outcome: tri(
            "Client ghadi ykhod haja ma bghahach w ghadi yz3ef.",
            "The customer gets something he didn't want and gets annoyed.",
            "Le client aura autre chose et sera fâché."
          ),
        },
        {
          text: "Il appelle Sophie en criant.",
          outcome: tri(
            "Sophie t9der t3awen, walakin b sout waty w b adab.",
            "Sophie can help, but quietly and politely.",
            "Sophie peut aider, mais calmement."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "La cliente",
    npcLine: "Bonjour, je voudrais trois croissants, s'il vous plaît.",
    prompt: tri(
      "Jaweb cliente: goul bien sûr madame w sewwel \"et avec ceci ?\"",
      "Answer the customer: say of course madam and ask \"et avec ceci ?\"",
      "Réponds : bien sûr madame, et demande « et avec ceci ? »"
    ),
    keywordGroups: [
      ["bien sur", "avec plaisir", "oui madame"],
      ["madame"],
      ["croissants", "trois croissants"],
      ["avec ceci", "ce sera tout", "autre chose"],
    ],
    tenseMarkers: ["je vous", "ce sera", "bien sur"],
    polite: "vous",
    modelFormal: "Bien sûr madame, trois croissants. Et avec ceci, ce sera tout ?",
    modelOral: "Bien sûr madame, trois croissants. Et avec ceci ?",
    correction: tri(
      "\"Et avec ceci ?\" hiya phrase dyal boulangerie f Fransa kamla.",
      "\"Et avec ceci ?\" is the bakery phrase all over France.",
      "« Et avec ceci ? » est la phrase des boulangeries en France."
    ),
  },
  questions: [
    q(
      "À quelle heure Amine est arrivé à la boulangerie ?",
      ["À six heures", "À neuf heures", "À midi"],
      0,
      "Wsel f setta dyal sbah, rihat lkhobz skhoun f zen9a.",
      "He arrived at six, with the smell of warm bread in the street."
    ),
    q(
      "Quelle phrase Sophie apprend à Amine ?",
      ["Et avec ceci ?", "À demain", "Bonne nuit"],
      0,
      "Sophie 3elmatou ygoul \"et avec ceci ?\" f akhir commande.",
      "Sophie taught him to say \"et avec ceci ?\" at the end of an order."
    ),
    q(
      "Qu'est-ce que la première cliente a pris en plus ?",
      ["Un gâteau", "Un croissant", "Un café"],
      1,
      "Men be3d \"et avec ceci ?\", zedet croissant.",
      "After \"et avec ceci ?\", she added a croissant."
    ),
    q(
      "Qu'est-ce qu'Amine fera demain matin ?",
      ["Il servira les clients tout seul", "Il dormira", "Il fera les croissants"],
      0,
      "Sophie galet ghadda ghadi yservi les clients bouhdo.",
      "Sophie said tomorrow he'll serve customers alone."
    ),
  ],
  keyPhrases: [
    k("Bonjour madame, je peux vous aider ?", "Bonjour madame, je vous sers ?", "Salam madame, n9der n3awnek ?", "Hello madam, can I help you?"),
    k("Et avec ceci, ce sera tout ?", "Et avec ceci ?", "W m3a hada, safi ?", "And with this, will that be all?"),
    k("Une baguette et deux croissants, c'est noté.", "Une baguette, deux croissants, c'est noté.", "Baguette w jouj croissants, ktebthom.", "One baguette and two croissants, noted."),
    k("Vous désirez autre chose, monsieur ?", "Autre chose, monsieur ?", "Bghit chi haja okhra monsieur ?", "Would you like anything else, sir?"),
    k("Pardon, vous pouvez répéter, s'il vous plaît ?", "Pardon, vous pouvez répéter ?", "Smeh liya, t9der t3awed, 3afak ?", "Sorry, can you repeat, please?"),
    k("Merci madame, bonne journée !", "Merci beaucoup, madame, bonne journée à vous !", "Choukran madame, nhar zwin !", "Thank you madam, have a good day!"),
  ],
  vocab: [
    v("la boulangerie", "boulangerie / mahal lkhobz", "the bakery", "Le magasin où on achète le pain."),
    v("le croissant", "croissant", "the croissant", "Le petit pain au beurre du matin."),
    v("la baguette", "baguette", "the baguette", "Le long pain français."),
    v("le pain au chocolat", "pain au chocolat / chocolatine", "the chocolate pastry", "Un croissant avec du chocolat dedans."),
    v("le comptoir", "comptoir / comptoir dyal magasin", "the counter", "La table entre le vendeur et le client."),
    v("servir", "yservi / ykhdem client", "to serve", "Donner au client ce qu'il demande.", "verbe"),
    v("le sachet", "sachet / sac sghir", "the small bag", "Le petit sac en papier pour le pain."),
    v("la commande", "commande / talab", "the order", "Ce que le client demande."),
    v("chaud", "skhoun", "warm / hot", "Pas froid, comme le pain du matin.", "adjectif"),
    v("l'odeur", "riha", "the smell", "Ce qu'on sent avec le nez."),
    v("derrière", "wra / mor", "behind", "De l'autre côté, pas devant.", "adverbe"),
    v("répéter", "y3awed", "to repeat", "Dire encore une fois.", "verbe"),
  ],
  grammar: {
    title: "Je voudrais… : demander poliment en magasin",
    note: tri(
      "Client kaygoul \"je voudrais une baguette\" machi \"je veux\". Voudrais = bghit b adab.",
      "Customers say \"je voudrais une baguette\", not \"je veux\". Voudrais = I'd like, politely.",
      "Le client dit « je voudrais », pas « je veux ». C'est plus poli."
    ),
    linkView: "grammar",
  },
  tenses: [
    t("est arrivé", "passeCompose", "arriver", "il"),
    t("remplissait", "imparfait", "remplir", "elle (l'odeur)"),
    t("achetait", "imparfait", "acheter", "il"),
    t("servait", "imparfait", "servir", "il"),
    t("a montré", "passeCompose", "montrer", "elle"),
    t("tu vas servir", "present", "aller + infinitif", "tu"),
    t("tu dis", "present", "dire", "tu"),
    t("ce sera", "futurSimple", "être", "ce"),
    t("tu serviras", "futurSimple", "servir", "tu"),
    t("a répété", "passeCompose", "répéter", "il"),
  ],
  expressions: [
    { text: "et avec ceci", darija: "w m3a hada ?", english: "and with this? / anything else?", defFr: "La phrase pour demander si le client veut autre chose." },
    { text: "pains au chocolat", darija: "pains au chocolat", english: "chocolate pastries", defFr: "Des croissants avec du chocolat." },
    { text: "pain chaud", darija: "khobz skhoun", english: "warm bread", defFr: "Le pain qui sort du four, le matin." },
  ],
  extension: {
    line: "Dans une boulangerie, un simple « et avec ceci ? » peut transformer une petite commande en vente plus importante.",
    question: "Pourquoi cette phrase est-elle utile pour le magasin ?",
    answerHint: tri(
      "Hit client y9der yzid haja okhra f commande.",
      "Because the customer may add something else to the order.",
      "Parce que le client peut ajouter autre chose."
    ),
  },
};

const retailCh2: Chapter = {
  id: "retail-supermarche-rayons",
  seasonId: "saison-retail",
  n: 2,
  titleFr: "Servir les clients au supermarché",
  titleDarija: "Service client f supermarché",
  titleEn: "Helping customers in the supermarket",
  emoji: "🛒",
  scene: tri(
    "Sophie kat7awwel Amine l supermarché dyal nafs groupe: les rayons, w client kay9elleb 3la produit.",
    "Sophie moves Amine to the group's supermarket: aisles, and a customer looking for a product.",
    "Sophie envoie Amine au supermarché du même groupe : les rayons, un client cherche un produit."
  ),
  paragraphs: [
    "La semaine suivante, Sophie a envoyé Amine au supermarché du même groupe. Le magasin était grand, avec des rayons de pâtes, de lait, de fruits et de produits pour la maison. Amine regardait tout avec de grands yeux.",
    "Un monsieur âgé cherchait du café partout. « Excusez-moi jeune homme, le café, c'est où ? » Amine a souri : « C'est au rayon quatre, monsieur, à côté du thé. Je vous montre le chemin. » Il a marché avec le monsieur jusqu'au café.",
    "Avant, Amine se perdait lui-même dans les grands magasins. Maintenant, il connaissait les rayons et il aidait les autres. Une dame a demandé les œufs, un étudiant cherchait le riz le moins cher.",
    "À la fin de la journée, Sophie a dit : « Les clients t'aiment bien, Amine. Demain, tu seras à la caisse avec Yassine. » Amine a eu un petit stress, mais aussi beaucoup de fierté.",
  ],
  dialogue: [
    {
      speaker: "Le client",
      formal: "Excusez-moi, je cherche le café, vous savez où il est ?",
      oral: "Excusez-moi, le café, c'est où, s'il vous plaît ?",
      darija: "Smeh liya, kan9elleb 3la café, 3ref fin kayn ?",
      english: "Excuse me, I'm looking for coffee, do you know where it is?",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Bien sûr monsieur, c'est au rayon quatre, à côté du thé.",
      oral: "Bien sûr monsieur, rayon quatre, juste à côté du thé.",
      darija: "Bien sûr monsieur, f rayon reb3a, 9rib mn atay.",
      english: "Of course sir, it's in aisle four, next to the tea.",
      register: REG_CLIENT,
    },
    {
      speaker: "Le client",
      formal: "Merci beaucoup, je tournais dans le magasin depuis dix minutes.",
      oral: "Merci ! Ça fait dix minutes que je tourne, moi.",
      darija: "Choukran bezzaf, 3echr d9aye9 w ana kandour f magasin.",
      english: "Thank you very much, I've been going around the shop for ten minutes.",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Avec plaisir monsieur, je vous montre le chemin si vous voulez.",
      oral: "Avec plaisir monsieur, je vous montre, venez.",
      darija: "B koul farah monsieur, ghadi nwerric tri9 ila bghit.",
      english: "With pleasure sir, I'll show you the way if you like.",
      register: REG_CLIENT,
    },
  ],
  decisions: [
    {
      promptFr: "Un client cherche un produit qu'Amine ne connaît pas. Il fait quoi ?",
      prompt: tri(
        "Client kay9elleb 3la produit Amine ma kay3erfoch. Ach ydir ?",
        "A customer looks for a product Amine doesn't know. What does he do?",
        "Un client cherche un produit inconnu pour Amine. Que fait-il ?"
      ),
      options: [
        {
          text: "« Un instant monsieur, je demande à ma collègue. »",
          outcome: tri(
            "Sahih ! Sewwel collègue ahsan mn ygoul ghalat.",
            "Right! Asking a colleague beats wrong information.",
            "Bonne idée ! Demander à une collègue, c'est mieux."
          ),
          good: true,
        },
        {
          text: "Il montre un rayon au hasard.",
          outcome: tri(
            "Client ghadi ydour w ghadi yz3ef.",
            "The customer will wander and get annoyed.",
            "Le client tournera et sera fâché."
          ),
        },
        {
          text: "« On n'a pas ça ici. » (sans vérifier)",
          outcome: tri(
            "Y9der ykoun produit kayn. Verifi awal.",
            "The product may exist. Check first.",
            "Le produit existe peut-être. Vérifie d'abord."
          ),
        },
      ],
    },
    {
      promptFr: "Une dame demande le produit le moins cher. Amine répond comment ?",
      prompt: tri(
        "Dame katleb produit arkhass. Amine ach kayjaweb ?",
        "A lady asks for the cheapest product. How does Amine answer?",
        "Une dame demande le produit le moins cher. Amine répond comment ?"
      ),
      options: [
        {
          text: "« Celui-ci est le moins cher, madame, et il est très bien. »",
          outcome: tri(
            "Parfait : jawab wadah w kay3awen client ykhtar.",
            "Perfect: clear answer, helps the customer choose.",
            "Parfait : réponse claire, il aide à choisir."
          ),
          good: true,
        },
        {
          text: "« Prenez le plus cher, c'est mieux. »",
          outcome: tri(
            "Dame tlebat arkhass. Sme3 client awal.",
            "She asked for the cheapest. Listen to the customer first.",
            "Elle a demandé le moins cher. Écoute d'abord."
          ),
        },
        {
          text: "« Je ne sais pas, regardez les prix. »",
          outcome: tri(
            "Machi service client. 3awen client b sourire.",
            "Not customer service. Help with a smile.",
            "Ce n'est pas du service client. Aide avec le sourire."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "La cliente",
    npcLine: "Bonjour, je cherche les œufs, s'il vous plaît.",
    prompt: tri(
      "Jaweb cliente: goul fin kaynin les œufs (rayon frais, 9rib mn lait).",
      "Answer the customer: say where the eggs are (fresh aisle, near the milk).",
      "Réponds : les œufs sont au rayon frais, à côté du lait."
    ),
    keywordGroups: [
      ["oeufs", "les oeufs"],
      ["rayon"],
      ["lait", "frais"],
      ["madame", "bien sur", "avec plaisir"],
    ],
    tenseMarkers: ["c'est", "ils sont", "je vous montre"],
    polite: "vous",
    modelFormal: "Bien sûr madame, les œufs sont au rayon frais, à côté du lait.",
    modelOral: "Bien sûr madame, les œufs, c'est au rayon frais, à côté du lait.",
    correction: tri(
      "\"C'est au rayon… à côté de…\" : tari9a sahla bach twerri tri9 f magasin.",
      "\"C'est au rayon… à côté de…\": easy way to give directions in a shop.",
      "« C'est au rayon… à côté de… » : facile pour montrer le chemin."
    ),
  },
  questions: [
    q(
      "Où est le café dans le supermarché ?",
      ["Au rayon quatre, à côté du thé", "À la caisse", "Dehors"],
      0,
      "Café f rayon reb3a, 9rib mn atay.",
      "Coffee is in aisle four, next to the tea."
    ),
    q(
      "Qu'est-ce qu'Amine faisait avant dans les grands magasins ?",
      ["Il se perdait", "Il travaillait", "Il chantait"],
      0,
      "9bel kan kaytih bouhdo f les grands magasins.",
      "Before, he got lost himself in big shops."
    ),
    q(
      "Qu'est-ce que l'étudiant cherchait ?",
      ["Le riz le moins cher", "Un café", "Des œufs"],
      0,
      "Étudiant kan kay9elleb 3la roz arkhass.",
      "The student was looking for the cheapest rice."
    ),
    q(
      "Où Amine travaillera demain ?",
      ["À la caisse avec Yassine", "À la boulangerie", "À la buanderie"],
      0,
      "Sophie galet ghadda ghadi ykoun f la caisse m3a Yassine.",
      "Sophie said tomorrow he'll be at the till with Yassine."
    ),
  ],
  keyPhrases: [
    k("C'est au rayon quatre, à côté du thé.", "Rayon quatre, à côté du thé.", "F rayon reb3a, 9rib mn atay.", "It's in aisle four, next to the tea."),
    k("Je vous montre le chemin, suivez-moi.", "Je vous montre, venez.", "Ghadi nwerric tri9, tebbe3ni.", "I'll show you the way, follow me."),
    k("Vous cherchez quelque chose en particulier ?", "Vous cherchez quelque chose ?", "Kat9elleb 3la chi haja b dabt ?", "Are you looking for something in particular?"),
    k("Celui-ci est le moins cher, madame.", "Celui-là, c'est le moins cher.", "Hada howa arkhass madame.", "This one is the cheapest, madam."),
    k("Un instant, je demande à ma collègue.", "Deux secondes, je demande à ma collègue, d'accord ?", "D9i9a, ghadi nsewwel collègue dyali.", "One moment, I'll ask my colleague."),
    k("Avec plaisir, bonne journée monsieur !", "Avec plaisir, bonne journée !", "B koul farah, nhar zwin monsieur !", "With pleasure, have a good day sir!"),
  ],
  vocab: [
    v("le supermarché", "supermarché / magasin kbir", "the supermarket", "Un grand magasin pour la nourriture."),
    v("le rayon", "rayon / 9ism f magasin", "the aisle / department", "La partie du magasin pour un type de produit."),
    v("le produit", "produit / montaj", "the product", "Une chose qu'on achète dans un magasin."),
    v("chercher", "y9elleb 3la", "to look for", "Essayer de trouver quelque chose.", "verbe"),
    v("à côté de", "9rib mn / janb", "next to", "Juste près de quelque chose.", "expression"),
    v("les pâtes", "pâtes / ma9arouna", "pasta", "Spaghetti, coquillettes, etc."),
    v("le lait", "lait / hlib", "milk", "La boisson blanche du petit déjeuner."),
    v("les œufs", "les œufs / lbid", "eggs", "On les mange le matin ou dans les gâteaux."),
    v("le riz", "riz / roz", "rice", "Des petits grains blancs qu'on cuit."),
    v("âgé", "kbir f sin", "elderly", "Une personne vieille, avec respect.", "adjectif"),
    v("se perdre", "ytih", "to get lost", "Ne pas savoir où on est.", "verbe"),
    v("le chemin", "tri9", "the way / path", "La route pour aller quelque part."),
  ],
  grammar: {
    title: "C'est où ? / C'est au rayon… : situer dans un magasin",
    note: tri(
      "Client kaysewwel \"c'est où ?\" w nta katjaweb \"c'est au rayon quatre, à côté du thé\".",
      "Customers ask \"c'est où?\" and you answer \"c'est au rayon quatre, à côté du thé\".",
      "Le client demande « c'est où ? », tu réponds « c'est au rayon quatre »."
    ),
    linkView: "oral",
  },
  tenses: [
    t("a envoyé", "passeCompose", "envoyer", "elle"),
    t("était grand", "imparfait", "être", "il"),
    t("cherchait", "imparfait", "chercher", "il"),
    t("je cherche", "present", "chercher", "je"),
    t("c'est au rayon quatre", "present", "être", "ce"),
    t("se perdait", "imparfait", "se perdre", "il"),
    t("connaissait", "imparfait", "connaître", "il"),
    t("tu seras", "futurSimple", "être", "tu"),
    t("a demandé", "passeCompose", "demander", "elle"),
    t("je vous montre", "present", "montrer", "je"),
  ],
  expressions: [
    { text: "à côté du thé", darija: "9rib mn atay", english: "next to the tea", defFr: "Juste près du thé." },
    { text: "le moins cher", darija: "arkhass", english: "the cheapest", defFr: "Le prix le plus petit." },
    { text: "avec plaisir", darija: "b koul farah", english: "with pleasure", defFr: "On le dit quand on aide avec le sourire." },
  ],
  extension: {
    line: "Connaître les rayons par cœur permet à Amine de répondre aux clients sans hésiter, même aux heures de pointe.",
    question: "Pourquoi connaître les rayons aide-t-il Amine ?",
    answerHint: tri(
      "Hit kayjaweb les clients b zerba bla ma ytfekker bezzaf.",
      "Because he answers customers quickly without hesitating.",
      "Parce qu'il répond vite, sans hésiter."
    ),
  },
};

const retailCh3: Chapter = {
  id: "retail-paiement-caisse",
  seasonId: "saison-retail",
  n: 3,
  titleFr: "Paiement : carte ou espèces ?",
  titleDarija: "Paiement : carte wla espèces ?",
  titleEn: "Payment: card or cash?",
  emoji: "💳",
  scene: tri(
    "Amine f la caisse m3a Yassine: terminal, monnaie, ticket de caisse, sans contact. W client nssa code dyalo !",
    "Amine at the till with Yassine: terminal, change, receipt, contactless. And a customer forgot his PIN!",
    "Amine à la caisse avec Yassine : terminal, monnaie, ticket de caisse, sans contact. Un client a oublié son code !"
  ),
  paragraphs: [
    "Mercredi, Amine travaillait à la caisse avec Yassine. Avant, les chiffres en français lui faisaient peur : soixante-dix, quatre-vingts… Maintenant, il répétait les prix calmement et les clients comprenaient.",
    "Une cliente a payé par carte sans contact. Amine a dit : « Vous pouvez poser votre carte sur le terminal, madame. » Bip ! Le paiement était accepté. Il lui a donné le ticket de caisse avec le sourire.",
    "Ensuite, un monsieur a payé en espèces avec un billet de cinquante euros. Amine a calculé la monnaie lentement : « Ça fait douze euros cinquante, je vous rends trente-sept euros cinquante. » Le monsieur a vérifié et il a hoché la tête.",
    "Soudain, un client a oublié son code de carte. Il stressait, la file attendait. Amine a dit calmement : « Pas de souci monsieur, on va réessayer. » Le code a marché au deuxième essai. Yassine a murmuré : « Bien géré, Amine. Demain, tu ouvriras la caisse tout seul. »",
  ],
  dialogue: [
    {
      speaker: "Amine",
      formal: "Bonjour madame, ça fera douze euros cinquante, s'il vous plaît.",
      oral: "Bonjour madame, ça fera douze cinquante.",
      darija: "Salam madame, ghadi ykoun tnach euro w khamsin.",
      english: "Hello madam, that will be twelve euros fifty, please.",
      register: REG_CLIENT,
    },
    {
      speaker: "La cliente",
      formal: "Je paie par carte, sans contact si c'est possible.",
      oral: "Par carte, en sans contact, c'est bon ?",
      darija: "Ghadi nkhelles b carte, sans contact ila momkin.",
      english: "I'll pay by card, contactless if possible.",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Bien sûr, vous pouvez poser votre carte sur le terminal.",
      oral: "Bien sûr, posez votre carte sur le terminal, là.",
      darija: "Bien sûr, hot carte dyalek 3la terminal.",
      english: "Of course, you can place your card on the terminal.",
      register: REG_CLIENT,
    },
    {
      speaker: "Yassine",
      formal: "Tu donnes toujours le ticket de caisse au client, d'accord ?",
      oral: "T'oublies pas le ticket de caisse, hein, toujours.",
      darija: "Dima 3ti ticket de caisse l client, wakha ?",
      english: "You always give the receipt to the customer, OK?",
      register: REG_COLLEGUE,
    },
  ],
  decisions: [
    {
      promptFr: "Un client a oublié son code et la file attend. Amine fait quoi ?",
      prompt: tri(
        "Client nssa code dyalo w la file katsenna. Amine ach ydir ?",
        "A customer forgot his PIN and the queue is waiting. What does Amine do?",
        "Un client a oublié son code. Amine fait quoi ?"
      ),
      options: [
        {
          text: "« Pas de souci monsieur, on va réessayer calmement. »",
          outcome: tri(
            "Parfait : hado2 kay3awen client ytfekker code.",
            "Perfect: calm helps the customer remember his PIN.",
            "Parfait : le calme aide le client à se rappeler."
          ),
          good: true,
        },
        {
          text: "« Vite monsieur, les gens attendent ! »",
          outcome: tri(
            "Stress ghadi yzid w client ghadi ynsa aktar.",
            "Stress makes him forget even more.",
            "Le stress fait oublier encore plus."
          ),
        },
        {
          text: "Il prend la carte et essaie lui-même.",
          outcome: tri(
            "Jamais ! Code dyal client, ghir howa li kaydkhlou.",
            "Never! The PIN is the customer's, only he types it.",
            "Jamais ! Le code, seul le client le tape."
          ),
        },
      ],
    },
    {
      promptFr: "Amine n'est pas sûr de la monnaie à rendre. Il fait quoi ?",
      prompt: tri(
        "Amine machi met2akked mn monnaie. Ach ydir ?",
        "Amine isn't sure about the change. What does he do?",
        "Amine n'est pas sûr de la monnaie. Que fait-il ?"
      ),
      options: [
        {
          text: "Il recompte lentement devant le client.",
          outcome: tri(
            "Sahih ! Y3awed l hsab b chwiya, bla stress.",
            "Right! Recount slowly, without stress.",
            "Bonne idée ! Recompter lentement, sans stress."
          ),
          good: true,
        },
        {
          text: "Il donne la monnaie vite, au hasard.",
          outcome: tri(
            "Ghalat f monnaie = mochkil m3a client w Sophie.",
            "Wrong change means problems with the customer and Sophie.",
            "Une erreur de monnaie, c'est un problème."
          ),
        },
        {
          text: "Il garde la monnaie pour lui.",
          outcome: tri(
            "Hada vol. Jamais, hata b ghalat khass ysselleh.",
            "That's stealing. Never; even a mistake must be fixed.",
            "C'est du vol. Jamais."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Le client",
    npcLine: "Bonjour, je paie en espèces, voici cinquante euros.",
    prompt: tri(
      "Jaweb client: goul total (douze euros cinquante) w monnaie li ghadi trje3.",
      "Answer the customer: say the total (twelve fifty) and the change you'll give back.",
      "Réponds : le total est douze euros cinquante, tu rends la monnaie."
    ),
    keywordGroups: [
      ["douze", "12"],
      ["cinquante", "50"],
      ["monnaie", "je vous rends", "trente-sept"],
      ["merci", "monsieur", "ticket"],
    ],
    tenseMarkers: ["ca fera", "je vous rends", "merci"],
    polite: "vous",
    modelFormal: "Merci monsieur, ça fait douze euros cinquante, je vous rends trente-sept euros cinquante et voici votre ticket.",
    modelOral: "Merci monsieur, douze cinquante, je vous rends trente-sept cinquante, et le ticket.",
    correction: tri(
      "F la caisse: goul total, goul monnaie, 3ti ticket. Dima b wadouh.",
      "At the till: say the total, say the change, give the receipt. Always clearly.",
      "À la caisse : le total, la monnaie, le ticket. Toujours clairement."
    ),
  },
  questions: [
    q(
      "Comment la cliente a payé ?",
      ["Par carte sans contact", "En espèces", "Par chèque"],
      0,
      "Khellsat b carte sans contact, bip w paiement accepté.",
      "She paid by contactless card; beep, payment accepted."
    ),
    q(
      "Avec quel billet le monsieur a payé ?",
      ["Dix euros", "Vingt euros", "Cinquante euros"],
      2,
      "Khelles b billet dyal khamsin euro.",
      "He paid with a fifty-euro note."
    ),
    q(
      "Qu'est-ce que le dernier client a oublié ?",
      ["Son code de carte", "Son sac", "Son ticket"],
      0,
      "Nssa code dyal carte, w tfekkro f tani marra.",
      "He forgot his card PIN and remembered on the second try."
    ),
    q(
      "Qu'est-ce qu'Amine fera demain selon Yassine ?",
      ["Il ouvrira la caisse tout seul", "Il fermera le magasin", "Il partira tôt"],
      0,
      "Yassine gal ghadda ghadi yhel la caisse bouhdo.",
      "Yassine said tomorrow he'll open the till alone."
    ),
  ],
  keyPhrases: [
    k("Ça fera douze euros cinquante, s'il vous plaît.", "Ça fera douze cinquante.", "Ghadi ykoun tnach euro w khamsin, 3afak.", "That will be twelve euros fifty, please."),
    k("Vous payez par carte ou en espèces ?", "Carte ou espèces ?", "Ghadi tkhelles b carte wla espèces ?", "Are you paying by card or cash?"),
    k("Vous pouvez poser votre carte sur le terminal.", "Posez votre carte sur le terminal, là.", "Hot carte dyalek 3la terminal.", "You can place your card on the terminal."),
    k("Je vous rends votre monnaie, voici votre ticket.", "Je vous rends la monnaie, et le ticket.", "Ha monnaie dyalek, w ha ticket.", "Here's your change and your receipt."),
    k("Pas de souci, on va réessayer calmement.", "Pas de souci, on réessaie.", "Ma kayn mochkil, ghadi n3awdou b hado2.", "No worries, we'll try again calmly."),
    k("Le paiement est accepté, merci madame.", "C'est accepté, merci madame.", "Paiement accepté, choukran madame.", "Payment accepted, thank you madam."),
  ],
  vocab: [
    v("la caisse", "caisse / sandou9 lkhlas", "the till / checkout", "L'endroit où on paie dans le magasin."),
    v("le terminal", "terminal dyal carte", "the card terminal", "La machine pour payer par carte."),
    v("la carte", "carte bancaire", "the (bank) card", "Pour payer sans espèces."),
    v("les espèces", "espèces / flous cash", "cash", "L'argent en billets et pièces."),
    v("la monnaie", "monnaie / sarf", "the change", "L'argent qu'on rend au client."),
    v("le ticket de caisse", "ticket de caisse / reçu", "the receipt", "Le papier avec les prix payés."),
    v("sans contact", "sans contact", "contactless", "Payer en posant la carte, sans code.", "expression"),
    v("le billet", "billet / war9a dyal flous", "the banknote", "Un billet de dix, vingt, cinquante euros."),
    v("le code", "code dyal carte", "the PIN code", "Les chiffres secrets de la carte."),
    v("calculer", "yehseb", "to calculate", "Compter avec les chiffres.", "verbe"),
    v("rendre", "yrje3 (monnaie)", "to give back", "Donner la monnaie au client.", "verbe"),
    v("la file", "file / saf dyal nass", "the queue", "Les gens qui attendent leur tour."),
  ],
  grammar: {
    title: "Ça fera… : annoncer le prix au futur",
    note: tri(
      "F la caisse kangoulou \"ça fera douze euros\" b futur simple. Hiya phrase dyal les magasins kamlin.",
      "At the till we say \"ça fera douze euros\" with futur simple. Every shop says it.",
      "À la caisse : « ça fera douze euros », au futur simple."
    ),
    linkView: "verbs",
  },
  tenses: [
    t("travaillait", "imparfait", "travailler", "il"),
    t("faisaient peur", "imparfait", "faire", "ils (les chiffres)"),
    t("répétait", "imparfait", "répéter", "il"),
    t("a payé", "passeCompose", "payer", "elle"),
    t("ça fera", "futurSimple", "faire", "ça"),
    t("je paie", "present", "payer", "je"),
    t("a calculé", "passeCompose", "calculer", "il"),
    t("je vous rends", "present", "rendre", "je"),
    t("a oublié", "passeCompose", "oublier", "il"),
    t("tu ouvriras", "futurSimple", "ouvrir", "tu"),
  ],
  expressions: [
    { text: "ticket de caisse", darija: "ticket / reçu", english: "receipt", defFr: "Le papier avec les prix payés." },
    { text: "sans contact", darija: "sans contact", english: "contactless", defFr: "Payer en posant la carte, sans code." },
    { text: "pas de souci", darija: "ma kayn mochkil", english: "no worries", defFr: "Ce n'est pas grave, on va trouver une solution." },
  ],
  extension: {
    line: "Même quand la file s'allonge, garder son calme à la caisse évite la plupart des tensions avec les clients.",
    question: "Pourquoi le calme est-il important à la caisse ?",
    answerHint: tri(
      "Hit kayn9ess stress w les problèmes m3a les clients.",
      "Because it reduces stress and problems with customers.",
      "Parce qu'il évite les tensions avec les clients."
    ),
  },
};

const retailCh4: Chapter = {
  id: "retail-reclamation-remboursement",
  seasonId: "saison-retail",
  n: 4,
  titleFr: "Réclamation et remboursement",
  titleDarija: "Réclamation w remboursement",
  titleEn: "Complaint and refund",
  emoji: "😤",
  scene: tri(
    "Client mécontent kaytleb remboursement. Amine khasso yeb9a hadi w y3eyyet l Sophie ila khass.",
    "An unhappy customer wants a refund. Amine must stay calm and call Sophie if needed.",
    "Un client mécontent demande un remboursement. Amine reste calme et appelle Sophie si besoin."
  ),
  paragraphs: [
    "Jeudi après-midi, un client est arrivé à la caisse, très mécontent. Il tenait un paquet de fromage et il parlait fort. « Ce fromage est périmé ! Je veux un remboursement tout de suite ! » Les autres clients regardaient.",
    "Avant, Amine aurait eu peur et il serait parti. Cette fois, il a respiré et il a dit calmement : « Je suis désolé monsieur, je vais vérifier la date avec vous. » La date était dépassée d'un jour, le client avait raison.",
    "Amine a appelé Sophie, la manager, parce que les remboursements, c'était son travail. Sophie a remboursé le client et elle lui a donné un nouveau fromage. Le client s'est calmé : « Merci, au moins vous écoutez. »",
    "Après, Sophie a dit à Amine : « Tu as bien géré. Demain, je t'apprendrai la procédure de remboursement. » Le soir, Amine a raconté à Khaoula : « Client en colère, et moi, calme comme un pro ! »",
  ],
  dialogue: [
    {
      speaker: "Le client",
      formal: "Ce fromage est périmé, je veux un remboursement, s'il vous plaît.",
      oral: "Ce fromage est périmé, je veux être remboursé, moi !",
      darija: "Had fromage périmé, bghit remboursement, 3afak.",
      english: "This cheese is out of date, I want a refund, please.",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Je suis désolé monsieur, je vais vérifier la date avec vous.",
      oral: "Je suis désolé monsieur, je vérifie la date avec vous, un instant.",
      darija: "Smeh liya monsieur, ghadi nverifi date m3ak.",
      english: "I'm sorry sir, I'll check the date with you.",
      register: REG_CLIENT,
    },
    {
      speaker: "Amine",
      formal: "Vous avez raison, la date est dépassée. J'appelle ma manager.",
      oral: "Vous avez raison, la date est dépassée. J'appelle ma manager, deux secondes.",
      darija: "3ndek lha9, date dazet. Ghadi n3eyyet l manager dyali.",
      english: "You're right, the date has passed. I'll call my manager.",
      register: REG_CLIENT,
    },
    {
      speaker: "Sophie",
      formal: "Bonjour monsieur, je vous rembourse tout de suite, excusez-nous.",
      oral: "Bonjour monsieur, je vous rembourse de suite, désolée.",
      darija: "Salam monsieur, ghadi nremboursek daba, smeh lina.",
      english: "Hello sir, I'll refund you right away, sorry about that.",
      register: REG_CLIENT,
    },
  ],
  decisions: [
    {
      promptFr: "Un client crie à la caisse. Amine réagit comment ?",
      prompt: tri(
        "Client kayghawwet f la caisse. Amine ach kaydir ?",
        "A customer is shouting at the till. How does Amine react?",
        "Un client crie à la caisse. Amine réagit comment ?"
      ),
      options: [
        {
          text: "Il reste calme, il s'excuse et il écoute.",
          outcome: tri(
            "Parfait : hado2 kayn9ess l ghadab dyal client.",
            "Perfect: calm reduces the customer's anger.",
            "Parfait : le calme baisse la colère du client."
          ),
          good: true,
        },
        {
          text: "Il crie aussi fort que le client.",
          outcome: tri(
            "Ghadi ywelli mochkil kbir, w Sophie ghadi tz3ef.",
            "It becomes a big problem, and Sophie will be angry.",
            "Ça devient un gros problème."
          ),
        },
        {
          text: "Il dit : « Ce n'est pas mon problème. »",
          outcome: tri(
            "Client ghadi yz3ef aktar w ghadi ykteb avis khayeb.",
            "The customer gets angrier and writes a bad review.",
            "Le client sera plus fâché et écrira un mauvais avis."
          ),
        },
      ],
    },
    {
      promptFr: "Le remboursement n'est pas le travail d'Amine. Il fait quoi ?",
      prompt: tri(
        "Remboursement machi khedmet Amine. Ach ydir ?",
        "Refunds aren't Amine's job. What does he do?",
        "Le remboursement n'est pas son travail. Que fait-il ?"
      ),
      options: [
        {
          text: "Il appelle Sophie, la manager, poliment.",
          outcome: tri(
            "Sahih ! Koul wahed w khedmeto, w client kaytsenna b hado2.",
            "Right! Everyone has their role, and the customer waits calmly.",
            "Bonne idée ! Chacun son rôle, le client attend calmement."
          ),
          good: true,
        },
        {
          text: "Il donne de l'argent de sa poche.",
          outcome: tri(
            "Jamais ! Flous dyal magasin machi dyalek.",
            "Never! The shop's money is not yours to give.",
            "Jamais ! L'argent du magasin n'est pas le tien."
          ),
        },
        {
          text: "Il dit au client de revenir demain.",
          outcome: tri(
            "Client 3ndo lha9 lyoum. Ma t2ajjelch l mochkil.",
            "The customer is right today. Don't delay the problem.",
            "Le client a raison aujourd'hui. Ne repousse pas."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Le client",
    npcLine: "Ce lait est périmé ! C'est inadmissible !",
    prompt: tri(
      "Jaweb client b hado2: a3tader, goul ghadi tverifi date w t3eyyet l manager.",
      "Answer calmly: apologise, say you'll check the date and call the manager.",
      "Réponds calmement : excuse-toi, vérifie la date, appelle la manager."
    ),
    keywordGroups: [
      ["desole", "pardon", "excusez"],
      ["monsieur", "madame"],
      ["verifier", "date", "je verifie"],
      ["manager", "remboursement", "rembourser"],
    ],
    tenseMarkers: ["je vais", "je suis desole", "j'appelle"],
    polite: "vous",
    modelFormal: "Je suis désolé monsieur, je vais vérifier la date et j'appelle ma manager pour le remboursement.",
    modelOral: "Désolé monsieur, je vérifie la date et j'appelle ma manager de suite.",
    correction: tri(
      "Client mécontent: a3tader awal, men be3d solution. Jamais tghawwet.",
      "Unhappy customer: apologise first, then solution. Never shout.",
      "Client mécontent : s'excuser d'abord, solution ensuite. Jamais crier."
    ),
  },
  questions: [
    q(
      "Pourquoi le client était mécontent ?",
      ["Le fromage était périmé", "Le magasin était fermé", "La caisse était lente"],
      0,
      "Fromage kan périmé, date dazet b nhar.",
      "The cheese was out of date, by one day."
    ),
    q(
      "Qu'est-ce qu'Amine a fait d'abord ?",
      ["Il a crié", "Il s'est excusé et a vérifié la date", "Il est parti"],
      1,
      "B9a hadi, a3tader w verifia date m3a client.",
      "He stayed calm, apologised and checked the date."
    ),
    q(
      "Qui a remboursé le client ?",
      ["Amine", "Yassine", "Sophie, la manager"],
      2,
      "Sophie hiya li rembourse, hit hada khedmetha.",
      "Sophie refunded him, because that's her job."
    ),
    q(
      "Qu'est-ce que Sophie apprendra à Amine demain ?",
      ["La procédure de remboursement", "Faire des croissants", "Fermer le magasin"],
      0,
      "Ghadda ghadi t3elmo procédure dyal remboursement.",
      "Tomorrow she'll teach him the refund procedure."
    ),
  ],
  keyPhrases: [
    k("Je suis désolé monsieur, je vais vérifier.", "Désolé monsieur, je vérifie de suite.", "Smeh liya monsieur, ghadi nverifi.", "I'm sorry sir, I'll check."),
    k("Vous avez raison, la date est dépassée.", "Vous avez raison, c'est périmé, désolé.", "3ndek lha9, date dazet.", "You're right, the date has passed."),
    k("J'appelle ma manager pour le remboursement.", "J'appelle ma manager, deux secondes.", "Ghadi n3eyyet l manager 3la remboursement.", "I'll call my manager for the refund."),
    k("On va trouver une solution ensemble.", "On trouve une solution, t'inquiétez pas.", "Ghadi nl9aw hal bjouj.", "We'll find a solution together."),
    k("Merci de votre patience, monsieur.", "Merci de votre patience.", "Choukran 3la sabrek monsieur.", "Thank you for your patience, sir."),
    k("Je comprends votre colère, excusez-nous.", "Je comprends, excusez-nous.", "Kanfhem ghadabek, smeh lina.", "I understand your anger, sorry about that."),
  ],
  vocab: [
    v("la réclamation", "réclamation / chikaya", "the complaint", "Quand un client dit un problème."),
    v("le remboursement", "remboursement / rje3 flous", "the refund", "Rendre l'argent au client."),
    v("rembourser", "yrembourser / yrje3 flous", "to refund", "Donner l'argent au client.", "verbe"),
    v("périmé", "périmé / dazet date", "out of date / expired", "La date est dépassée, on ne mange plus.", "adjectif"),
    v("mécontent", "mécontent / machi radi", "unhappy / dissatisfied", "Pas content, fâché.", "adjectif"),
    v("la date", "date / tarikh", "the date", "Le jour écrit sur le produit."),
    v("dépassé", "daz / fat", "passed / exceeded", "Après la limite, trop tard.", "adjectif"),
    v("le fromage", "fromage / jben", "cheese", "On le mange avec du pain."),
    v("la manager", "manager / chef", "the manager (f.)", "La chef du magasin."),
    v("se calmer", "yethadden", "to calm down", "Devenir calme après la colère.", "verbe"),
    v("la procédure", "procédure / tari9a resmi", "the procedure", "Les étapes officielles pour faire quelque chose."),
    v("la patience", "sabr", "patience", "Attendre calmement, sans colère."),
  ],
  grammar: {
    title: "Je vais + infinitif : dire l'action immédiate",
    note: tri(
      "M3a client mécontent: \"je vais vérifier\", \"j'appelle ma manager\". Action daba, machi ghadda.",
      "With an unhappy customer: \"je vais vérifier\", \"j'appelle ma manager\". Action now, not tomorrow.",
      "Avec un client mécontent : « je vais vérifier », action immédiate."
    ),
    linkView: "grammar",
  },
  tenses: [
    t("est arrivé", "passeCompose", "arriver", "il"),
    t("tenait", "imparfait", "tenir", "il"),
    t("parlait fort", "imparfait", "parler", "il"),
    t("je veux", "present", "vouloir", "je"),
    t("a respiré", "passeCompose", "respirer", "il"),
    t("je vais vérifier", "present", "aller + infinitif", "je"),
    t("était dépassée", "imparfait", "être", "elle"),
    t("a appelé", "passeCompose", "appeler", "il"),
    t("je vous rembourse", "present", "rembourser", "je"),
    t("je t'apprendrai", "futurSimple", "apprendre", "je"),
  ],
  expressions: [
    { text: "je suis désolé", darija: "smeh liya", english: "I'm sorry", defFr: "On le dit pour s'excuser poliment." },
    { text: "vous avez raison", darija: "3ndek lha9", english: "you're right", defFr: "Ce que tu dis est vrai." },
    { text: "tout de suite", darija: "daba daba", english: "right away", defFr: "Maintenant, sans attendre." },
  ],
  extension: {
    line: "Un client mécontent qu'on écoute vraiment peut devenir un client fidèle, alors qu'un client ignoré ne revient jamais.",
    question: "Pourquoi écouter un client mécontent est-il important ?",
    answerHint: tri(
      "Hit y9der ywelli client fidèle ila sme3tih mzyan.",
      "Because he can become a loyal customer if you listen well.",
      "Parce qu'il peut devenir un client fidèle."
    ),
  },
};

const retailCh5: Chapter = {
  id: "retail-stock-rayons",
  seasonId: "saison-retail",
  n: 5,
  titleFr: "Stock et rayons",
  titleDarija: "Stock w les rayons",
  titleEn: "Stock and shelves",
  emoji: "📦",
  scene: tri(
    "Amine kaydir inventaire, kayverifi les dates w kay3emmer les rayons m3a Yassine.",
    "Amine does inventory, checks dates and fills the shelves with Yassine.",
    "Amine fait l'inventaire, vérifie les dates et remplit les rayons avec Yassine."
  ),
  paragraphs: [
    "Vendredi matin, le camion de livraison est arrivé derrière le magasin. Sophie a dit : « Aujourd'hui, on fait l'inventaire et on remplit les rayons. » Amine a pris un carton de lait, il était lourd comme un sac de ciment.",
    "Yassine lui a montré la règle des dates : « Les produits avec la date proche devant, les nouveaux derrière. Comme ça, on ne jette rien. » Avant, Amine mettait tout au hasard dans son frigo, maintenant il comprenait la logique.",
    "Dans le rayon des yaourts, Amine a trouvé trois pots périmés. Il les a enlevés tout de suite et il les a notés sur la liste. « Bien vu », a dit Yassine. « Le client d'hier ne reviendra pas crier ! » Les deux ont ri.",
    "À midi, les rayons étaient pleins et beaux. Sophie a regardé et elle a dit : « Demain samedi, ce sera le grand jour des clients, et vous serez prêts. » Amine a rangé les cartons vides, fatigué mais fier du rayon parfait.",
  ],
  dialogue: [
    {
      speaker: "Sophie",
      formal: "Amine, tu peux remplir le rayon du lait, s'il te plaît ?",
      oral: "Amine, tu remplis le rayon du lait, stp ?",
      darija: "Amine, t9der t3emmer rayon dyal lait, 3afak ?",
      english: "Amine, can you fill the milk aisle, please?",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "Oui Sophie, je mets les dates proches devant, c'est ça ?",
      oral: "Oui Sophie, les dates proches devant, c'est ça ?",
      darija: "Ah Sophie, les dates 9rab l9oddam, yak ?",
      english: "Yes Sophie, I put the nearest dates at the front, right?",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Yassine",
      formal: "Exactement. Et tu vérifies les dates de tous les yaourts.",
      oral: "Exact. Et tu check les dates des yaourts, hein.",
      darija: "Exactement. W verifi les dates dyal les yaourts kamlin.",
      english: "Exactly. And you check the dates on all the yoghurts.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "D'accord, j'ai trouvé trois pots périmés, je les enlève.",
      oral: "Ok, j'ai trouvé trois pots périmés, je les enlève de suite.",
      darija: "Wakha, l9it tlata dyal pots périmés, ghadi n7eyyedhom.",
      english: "OK, I found three expired pots, I'll remove them.",
      register: REG_COLLEGUE,
    },
  ],
  decisions: [
    {
      promptFr: "Amine trouve des yaourts périmés dans le rayon. Il fait quoi ?",
      prompt: tri(
        "Amine l9a yaourts périmés f rayon. Ach ydir ?",
        "Amine finds expired yoghurts on the shelf. What does he do?",
        "Amine trouve des yaourts périmés. Que fait-il ?"
      ),
      options: [
        {
          text: "Il les enlève et il les note sur la liste.",
          outcome: tri(
            "Parfait : client ma ghadi ychri produit périmé.",
            "Perfect: no customer will buy an expired product.",
            "Parfait : aucun client n'achètera un produit périmé."
          ),
          good: true,
        },
        {
          text: "Il les laisse, quelqu'un va les acheter.",
          outcome: tri(
            "Client ghadi yrje3 yghawwet, bhal nhar fromage.",
            "A customer will come back shouting, like the cheese day.",
            "Un client reviendra crier, comme pour le fromage."
          ),
        },
        {
          text: "Il les mange pendant la pause.",
          outcome: tri(
            "Produit périmé y9der ymreddek. Jamais !",
            "Expired food can make you sick. Never!",
            "Un produit périmé peut rendre malade. Jamais !"
          ),
        },
      ],
    },
    {
      promptFr: "Un carton est très lourd. Amine fait quoi ?",
      prompt: tri(
        "Carton t9il bezzaf. Amine ach ydir ?",
        "A box is very heavy. What does Amine do?",
        "Un carton est très lourd. Amine fait quoi ?"
      ),
      options: [
        {
          text: "« Yassine, tu peux m'aider avec ce carton ? »",
          outcome: tri(
            "Sahih ! Demander aide = protéger dahrek.",
            "Right! Asking for help protects your back.",
            "Bonne idée ! Demander de l'aide protège le dos."
          ),
          good: true,
        },
        {
          text: "Il le porte seul en courant.",
          outcome: tri(
            "Dahrek ghadi yderrek w carton y9der ytih.",
            "Your back will hurt and the box can fall.",
            "Le dos fera mal et le carton peut tomber."
          ),
        },
        {
          text: "Il laisse le carton au milieu du rayon.",
          outcome: tri(
            "Les clients ghadi yt3ettrou w Sophie ghadi tz3ef.",
            "Customers will trip and Sophie will be annoyed.",
            "Les clients vont trébucher."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Sophie",
    npcLine: "Amine, le rayon des yaourts est terminé ?",
    prompt: tri(
      "Jaweb Sophie: goul ah, 3emmerti rayon w 7eyyedti les pots périmés.",
      "Answer Sophie: yes, you filled the aisle and removed the expired pots.",
      "Réponds à Sophie : oui, rayon rempli et pots périmés enlevés."
    ),
    keywordGroups: [
      ["oui", "termine", "c'est fait"],
      ["rayon"],
      ["yaourts", "pots"],
      ["perimes", "enleves", "j'ai enleve"],
    ],
    tenseMarkers: ["j'ai", "c'est", "termine"],
    polite: "tu",
    modelFormal: "Oui Sophie, j'ai rempli le rayon des yaourts et j'ai enlevé les pots périmés.",
    modelOral: "Oui Sophie, rayon des yaourts terminé, et j'ai enlevé les périmés.",
    correction: tri(
      "M3a Sophie: \"tu\" normal, walakin jawab wadah b passé composé.",
      "With Sophie: \"tu\" is normal, but answer clearly in passé composé.",
      "Avec Sophie : « tu » normal, réponse claire au passé composé."
    ),
  },
  questions: [
    q(
      "Qu'est-ce que Sophie veut faire vendredi matin ?",
      ["L'inventaire et remplir les rayons", "Fermer le magasin", "Une fête"],
      0,
      "Bghat inventaire w t3emmer les rayons men be3d livraison.",
      "She wants inventory and to fill the shelves after the delivery."
    ),
    q(
      "Quelle est la règle des dates selon Yassine ?",
      ["Dates proches devant, nouveaux derrière", "Tout au hasard", "Nouveaux devant"],
      0,
      "Les dates 9rab l9oddam bach ma nrmiw walou.",
      "Nearest dates at the front so nothing is thrown away."
    ),
    q(
      "Combien de pots périmés Amine a trouvés ?",
      ["Un", "Trois", "Dix"],
      1,
      "L9a tlata dyal pots périmés f rayon yaourts.",
      "He found three expired pots in the yoghurt aisle."
    ),
    q(
      "Pourquoi samedi est un grand jour ?",
      ["C'est le grand jour des clients", "Le magasin ferme", "C'est férié"],
      0,
      "Sebt howa nhar les clients bezzaf f supermarché.",
      "Saturday is the big customer day at the supermarket."
    ),
  ],
  keyPhrases: [
    k("Je remplis le rayon du lait.", "Je remplis le rayon du lait, là.", "Kan3emmer rayon dyal lait.", "I'm filling the milk aisle."),
    k("Les dates proches devant, les nouveaux derrière.", "Dates proches devant, nouveaux derrière.", "Les dates 9rab l9oddam, jdad lor.", "Nearest dates in front, new ones behind."),
    k("J'ai trouvé des produits périmés, je les enlève.", "J'ai trouvé des périmés, je les enlève.", "L9it produits périmés, ghadi n7eyyedhom.", "I found expired products, I'll remove them."),
    k("Tu peux m'aider avec ce carton lourd ?", "Tu peux m'aider avec ce carton ?", "T9der t3awenni m3a had carton t9il ?", "Can you help me with this heavy box?"),
    k("Le rayon est plein et propre.", "Le rayon, c'est plein et propre.", "Rayon 3amer w n9i.", "The aisle is full and clean."),
    k("Il manque du stock, je note sur la liste.", "Y'a plus de stock, je note.", "Na9es stock, ghadi nkteb f liste.", "Stock is missing, I'll note it on the list."),
  ],
  vocab: [
    v("le stock", "stock / makhzoun", "stock / inventory", "Les produits gardés dans le magasin."),
    v("l'inventaire", "inventaire / jard", "the inventory / stocktake", "Compter tous les produits du magasin."),
    v("la livraison", "livraison / tawssil", "the delivery", "Quand le camion apporte les produits."),
    v("le carton", "carton / sandou9 kartoun", "the cardboard box", "Une boîte en carton pour les produits."),
    v("remplir", "y3emmer", "to fill", "Mettre des produits dans le rayon vide.", "verbe"),
    v("le yaourt", "yaourt / danone", "yoghurt", "Un produit au lait, dans un petit pot."),
    v("le pot", "pot / 3elba sghira", "the pot / tub", "Le petit récipient du yaourt."),
    v("lourd", "t9il", "heavy", "Difficile à porter.", "adjectif"),
    v("vide", "khawi", "empty", "Il n'y a rien dedans.", "adjectif"),
    v("devant", "l9oddam", "in front", "Le premier, pas derrière.", "adverbe"),
    v("derrière", "lor / wra", "behind", "Après, pas devant.", "adverbe"),
    v("jeter", "yrmi", "to throw away", "Mettre à la poubelle.", "verbe"),
  ],
  grammar: {
    title: "Devant / derrière : placer les produits",
    note: tri(
      "\"Les dates proches devant, les nouveaux derrière\" : phrase mohimma f stock w rayons.",
      "\"Les dates proches devant, les nouveaux derrière\": key phrase for stock and shelves.",
      "« Devant » et « derrière » pour placer les produits dans le rayon."
    ),
    linkView: "grammar",
  },
  tenses: [
    t("est arrivé", "passeCompose", "arriver", "il"),
    t("on fait l'inventaire", "present", "faire", "on"),
    t("on remplit", "present", "remplir", "on"),
    t("était lourd", "imparfait", "être", "il"),
    t("mettait", "imparfait", "mettre", "il"),
    t("comprenait", "imparfait", "comprendre", "il"),
    t("a trouvé", "passeCompose", "trouver", "il"),
    t("étaient pleins", "imparfait", "être", "ils"),
    t("ce sera", "futurSimple", "être", "ce"),
    t("vous serez prêts", "futurSimple", "être", "vous"),
  ],
  expressions: [
    { text: "remplit les rayons", darija: "y3emmer les rayons", english: "to fill the shelves", defFr: "Mettre les produits dans les rayons." },
    { text: "dates proches", darija: "les dates 9rab", english: "near expiry dates", defFr: "Les dates qui arrivent bientôt." },
    { text: "bien vu", darija: "choufti mzyan / bravo", english: "well spotted", defFr: "On le dit quand quelqu'un voit un problème." },
  ],
  extension: {
    line: "Une bonne rotation des dates réduit le gaspillage et évite les réclamations des clients le lendemain.",
    question: "Pourquoi la rotation des dates est-elle utile ?",
    answerHint: tri(
      "Katn9ess gaspillage w réclamations dyal les clients.",
      "It reduces waste and customer complaints.",
      "Elle réduit le gaspillage et les réclamations."
    ),
  },
};

const retailCh6: Chapter = {
  id: "retail-collegue-absent",
  seasonId: "saison-retail",
  n: 6,
  titleFr: "Un collègue absent",
  titleDarija: "Collègue absent",
  titleEn: "A colleague is absent",
  emoji: "🤝",
  scene: tri(
    "Samedi, Yassine absent w magasin 3amer. Sophie katleb mn Amine yremplacer w ydir heures en plus.",
    "Saturday, Yassine is absent and the shop is full. Sophie asks Amine to cover and do extra hours.",
    "Samedi, Yassine est absent et le magasin est plein. Sophie demande à Amine de le remplacer."
  ),
  paragraphs: [
    "Samedi matin, le magasin était plein de clients. Mais Yassine était absent : il était malade, avec de la fièvre. Sophie regardait le planning avec stress. « Amine, tu peux rester deux heures en plus ? »",
    "Avant, Amine disait toujours oui sans réfléchir, même quand il était fatigué. Cette fois, il a regardé son planning : il finissait à quatorze heures et il n'avait rien après. « D'accord Sophie, je remplace Yassine à la caisse. »",
    "La journée était longue, mais l'équipe s'entraidait. Une collègue a apporté du café, Sophie a aidé aux rayons. À seize heures, les clients partaient enfin et le magasin devenait calme, presque silencieux.",
    "Sophie a dit : « Merci Amine, tu as sauvé le samedi. La semaine prochaine, tu auras ton dimanche libre, promis. » Le soir, Khaoula a ri : « Boulangerie, caisse, rayons… Amine, tu es le héros du magasin ! »",
  ],
  dialogue: [
    {
      speaker: "Sophie",
      formal: "Amine, Yassine est absent aujourd'hui, tu peux le remplacer ?",
      oral: "Amine, Yassine est absent, tu peux le remplacer, stp ?",
      darija: "Amine, Yassine absent lyoum, t9der tremplacih ?",
      english: "Amine, Yassine is absent today, can you replace him?",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "Oui Sophie, je peux rester deux heures en plus à la caisse.",
      oral: "Oui Sophie, je reste deux heures en plus à la caisse, pas de souci.",
      darija: "Ah Sophie, n9der nb9a jouj sway3 zaydin f la caisse.",
      english: "Yes Sophie, I can stay two extra hours at the till.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Sophie",
      formal: "Merci beaucoup, l'équipe compte sur toi ce samedi.",
      oral: "Merci, vraiment, l'équipe compte sur toi aujourd'hui.",
      darija: "Choukran bezzaf, équipe kat3awwel 3lik had sebt.",
      english: "Thank you so much, the team is counting on you this Saturday.",
      register: REG_COLLEGUE,
    },
    {
      speaker: "Amine",
      formal: "Avec plaisir, on s'entraide dans l'équipe, c'est normal.",
      oral: "Avec plaisir, on s'entraide, c'est normal entre collègues.",
      darija: "B koul farah, kant3awnou f équipe, hada normal.",
      english: "With pleasure, we help each other in the team, it's normal.",
      register: REG_COLLEGUE,
    },
  ],
  decisions: [
    {
      promptFr: "Sophie demande deux heures en plus à Amine. Il répond comment ?",
      prompt: tri(
        "Sophie katleb jouj sway3 zaydin. Amine ach kayjaweb ?",
        "Sophie asks Amine for two extra hours. How does he answer?",
        "Sophie demande deux heures en plus. Amine répond comment ?"
      ),
      options: [
        {
          text: "« D'accord Sophie, je peux rester jusqu'à seize heures. »",
          outcome: tri(
            "Parfait : oui wadah b sa3a mohaddada.",
            "Perfect: a clear yes with a specific time.",
            "Parfait : oui clair, avec une heure précise."
          ),
          good: true,
        },
        {
          text: "« Non, jamais, débrouille-toi. »",
          outcome: tri(
            "Équipe ma katb9ach équipe b had l kalam.",
            "A team stops being a team with those words.",
            "Une équipe ne parle pas comme ça."
          ),
        },
        {
          text: "Il dit oui mais il part à quatorze heures.",
          outcome: tri(
            "Wa3d bla wafa = Sophie ma ghadi tti9ch bih.",
            "A broken promise means Sophie won't trust him.",
            "Une promesse non tenue casse la confiance."
          ),
        },
      ],
    },
    {
      promptFr: "Amine est très fatigué un autre jour et Sophie demande encore des heures. Il dit quoi ?",
      prompt: tri(
        "Amine 3eyyan bezzaf nhar akhor w Sophie katleb heures okhrin. Ach ygoul ?",
        "Amine is very tired another day and Sophie asks for more hours. What does he say?",
        "Amine est très fatigué. Sophie demande encore des heures. Il dit quoi ?"
      ),
      options: [
        {
          text: "« Désolé Sophie, aujourd'hui je suis trop fatigué, je préfère dire non. »",
          outcome: tri(
            "Sahih ! Tgoul la b adab hta hiya compétence.",
            "Right! Saying no politely is also a skill.",
            "Bonne idée ! Dire non poliment, c'est aussi une compétence."
          ),
          good: true,
        },
        {
          text: "Il dit oui et il tombe malade le lendemain.",
          outcome: tri(
            "Corps dyalek 3ndo limites. Sme3 rassek.",
            "Your body has limits. Listen to yourself.",
            "Le corps a des limites. Écoute-toi."
          ),
        },
        {
          text: "Il ne vient pas au travail sans prévenir.",
          outcome: tri(
            "Jamais ! Dima 3lem Sophie 9bel.",
            "Never! Always warn Sophie before.",
            "Jamais ! Préviens toujours Sophie avant."
          ),
        },
      ],
    },
  ],
  roleplay: {
    npc: "Sophie",
    npcLine: "Amine, tu peux remplacer Yassine samedi prochain ?",
    prompt: tri(
      "Jaweb Sophie: goul ah, w sewwel 3la les heures f planning.",
      "Answer Sophie: say yes, and ask about the hours in the schedule.",
      "Réponds à Sophie : oui, et demande les heures du planning."
    ),
    keywordGroups: [
      ["oui", "d'accord", "bien sur", "avec plaisir"],
      ["remplacer", "yassine", "samedi"],
      ["heures", "planning", "quelle heure"],
      ["caisse", "equipe", "merci"],
    ],
    tenseMarkers: ["je peux", "je vais", "samedi"],
    polite: "tu",
    modelFormal: "Oui Sophie, je peux remplacer Yassine samedi. Quelles sont les heures sur le planning ?",
    modelOral: "Oui Sophie, je remplace Yassine samedi, pas de souci. C'est quelles heures ?",
    correction: tri(
      "Goul oui + sewwel 3la les heures: wadah mn awal.",
      "Say yes + ask about the hours: clear from the start.",
      "Dis oui et demande les heures : clair dès le début."
    ),
  },
  questions: [
    q(
      "Pourquoi Yassine est absent samedi ?",
      ["Il est malade, avec de la fièvre", "Il est en vacances", "Il a démissionné"],
      0,
      "Yassine mrid b skhouniya, dakchi 3lach absent.",
      "Yassine is ill with a fever, that's why he's absent."
    ),
    q(
      "Combien d'heures en plus Amine reste ?",
      ["Une heure", "Deux heures", "Cinq heures"],
      1,
      "B9a jouj sway3 zaydin f la caisse.",
      "He stayed two extra hours at the till."
    ),
    q(
      "Qu'est-ce qu'Amine faisait avant quand on lui demandait quelque chose ?",
      ["Il disait toujours oui sans réfléchir", "Il disait toujours non", "Il partait"],
      0,
      "9bel kan kaygoul oui dima bla ma yfekker.",
      "Before, he always said yes without thinking."
    ),
    q(
      "Qu'est-ce que Sophie promet à Amine ?",
      ["Son dimanche libre la semaine prochaine", "Une augmentation", "Un nouveau magasin"],
      0,
      "Wa3edato b dimanche libre simana jaya.",
      "She promised him his Sunday off next week."
    ),
  ],
  keyPhrases: [
    k("Je peux remplacer mon collègue samedi.", "Je remplace mon collègue samedi, pas de souci.", "N9der nremplacer collègue dyali sebt.", "I can replace my colleague on Saturday."),
    k("Je peux rester deux heures en plus.", "Je reste deux heures en plus.", "N9der nb9a jouj sway3 zaydin.", "I can stay two extra hours."),
    k("Quelles sont mes heures sur le planning ?", "C'est quelles heures, sur le planning ?", "Achnouma les heures dyali f planning ?", "What are my hours on the schedule?"),
    k("On s'entraide dans l'équipe, c'est normal.", "On s'entraide, c'est normal.", "Kant3awnou f équipe, hada normal.", "We help each other in the team, it's normal."),
    k("Désolé, aujourd'hui je suis trop fatigué.", "Désolé, aujourd'hui chuis trop fatigué.", "Smeh liya, lyoum 3eyyan bezzaf.", "Sorry, today I'm too tired."),
    k("Merci pour ton aide, l'équipe compte sur toi.", "Merci, l'équipe compte sur toi.", "Choukran 3la mousa3ada, équipe kat3awwel 3lik.", "Thanks for your help, the team counts on you."),
  ],
  vocab: [
    v("le collègue / la collègue", "collègue / zamil f lkhedma", "the colleague", "La personne qui travaille avec toi."),
    v("absent", "absent / ghayeb", "absent", "Pas là, pas au travail.", "adjectif"),
    v("remplacer", "yremplacer / ykhod blast", "to replace / cover for", "Travailler à la place de quelqu'un.", "verbe"),
    v("le planning", "planning / jadwal", "the schedule", "Le tableau avec les heures de travail."),
    v("les heures en plus", "heures zaydin", "extra hours / overtime", "Travailler plus que les heures normales.", "expression"),
    v("l'équipe", "équipe / fari9", "the team", "Les gens qui travaillent ensemble."),
    v("la fièvre", "skhouniya / fièvre", "fever", "Quand le corps est trop chaud, malade."),
    v("malade", "mrid", "ill / sick", "Pas en bonne santé.", "adjectif"),
    v("s'entraider", "yt3awnou", "to help each other", "Aider les autres et recevoir de l'aide.", "verbe"),
    v("compter sur", "y3awwel 3la", "to count on", "Croire qu'une personne va aider.", "verbe"),
    v("libre", "libre / khawi (wa9t)", "free / off", "Sans travail, on peut se reposer.", "adjectif"),
    v("fatigué", "3eyyan", "tired", "Le corps veut se reposer.", "adjectif"),
  ],
  grammar: {
    title: "Je peux + infinitif : proposer son aide",
    note: tri(
      "\"Je peux rester\", \"je peux remplacer\" : tari9a wadha bach t9tarah aide f lkhedma.",
      "\"Je peux rester\", \"je peux remplacer\": a clear way to offer help at work.",
      "« Je peux rester », « je peux remplacer » : proposer son aide clairement."
    ),
    linkView: "grammar",
  },
  tenses: [
    t("était plein", "imparfait", "être", "il"),
    t("était malade", "imparfait", "être", "il"),
    t("regardait", "imparfait", "regarder", "elle"),
    t("tu peux rester", "present", "pouvoir", "tu"),
    t("disait toujours oui", "imparfait", "dire", "il"),
    t("a regardé", "passeCompose", "regarder", "il"),
    t("je remplace", "present", "remplacer", "je"),
    t("a apporté", "passeCompose", "apporter", "elle"),
    t("tu as sauvé", "passeCompose", "sauver", "tu"),
    t("tu auras", "futurSimple", "avoir", "tu"),
  ],
  expressions: [
    { text: "deux heures en plus", darija: "jouj sway3 zaydin", english: "two extra hours", defFr: "Travailler deux heures de plus." },
    { text: "compte sur toi", darija: "kat3awwel 3lik", english: "counts on you", defFr: "L'équipe croit en ton aide." },
    { text: "avec plaisir", darija: "b koul farah", english: "with pleasure", defFr: "On le dit quand on aide avec le sourire." },
  ],
  extension: {
    line: "Savoir dire oui quand on peut, et non quand on est épuisé, c'est ce qui permet de durer dans un travail d'équipe.",
    question: "Pourquoi faut-il parfois dire non au travail ?",
    answerHint: tri(
      "Bach ma t3eyyach bezzaf w teb9a b sehtek.",
      "So you don't get exhausted and stay healthy.",
      "Pour ne pas s'épuiser et rester en forme."
    ),
  },
};

const retailSeason: Season = {
  id: "saison-retail",
  path: "retail",
  titleFr: "Saison Retail : magasin et service client",
  titleDarija: "Saison retail : magasin w service client",
  titleEn: "Retail Season: shop and customer service",
  emoji: "🛍️",
  color: "#db2777",
  characters: ["Amine", "Sophie (manager)", "Yassine (collègue)", "Le client difficile", "Khaoula (cameo)"],
  chapters: [retailCh1, retailCh2, retailCh3, retailCh4, retailCh5, retailCh6],
};

export const seasonsB: Season[] = [hotelSeason, retailSeason];
