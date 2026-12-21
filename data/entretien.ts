/**
 * « Décrocher un entretien » — real dialogue training: Moi vs Recruteur,
 * from « Bonjour » to a clear next step (entretien / CV / rappeler).
 * A1–A2 oral French, « vous » with the responsable, short lines.
 * Fictional Adam; experience TYPES only (nettoyage, plongeur, préparateur,
 * hôtel nuit/lingerie, pâtisserie, livreur, étudiant polyvalent).
 * No invented dates/availability/status: {prenom} {ville} {disponibilites}
 * are editable slots, and the visa line is gated by an explicit profile
 * opt-in (see lib/entretien.ts). Darija in Arabic script; pronunciation
 * respellings in Arabic letters are approximate help, marked as such in UI.
 */

export type EntretienEnding = "entretien" | "cv" | "rappel";

export interface EntretienStep {
  id: string;
  /** what the recruteur just said (one sentence / one question) */
  recruteur: string;
  recruteurDarija: string;
  /** my model answer */
  moi: string;
  oral: string;
  darija: string;
  /** approximate pronunciation in Arabic letters (key lines) */
  pron?: string;
  chunks: string[];
  keywords: string[];
  key?: boolean;
  kind?: "visa" | "demande" | "branche" | "suivi";
}

export interface EntretienDialogue {
  id: string;
  titleFr: string;
  titleDarija: string;
  poste: string;
  lieu: string;
  /** outcome shown in « Lire un exemple » (training can branch differently) */
  ending: EntretienEnding;
  steps: EntretienStep[];
}

interface RoleCfg {
  id: string;
  titleFr: string;
  titleDarija: string;
  poste: string;
  lieu: string;
  ending: EntretienEnding;
  /** recruteur greeting / opening */
  ouverture: [string, string];
  /** my first line: greeting + what I look for */
  premier: [string, string, string]; // moi, oral, darija
  experience: [string, string, string];
  taches: [string, string, string];
  /** smart honest answer about equipment difference */
  equipement: [string, string, string];
  horairesQ: [string, string];
}

const DEMANDE = "Est-ce que je peux passer pour un entretien cette semaine ?";
const VISA_Q: [string, string] = [
  "Vous avez un titre de séjour ?",
  "واش عندك titre de séjour؟",
];

function steps(c: RoleCfg): EntretienStep[] {
  const branch: Record<EntretienEnding, EntretienStep> = {
    entretien: {
      id: "branche", kind: "branche",
      recruteur: "D'accord. Vous pouvez passer un matin cette semaine ?",
      recruteurDarija: "واخا. تقدر تجي واحد الصباح هاد السيمانة؟",
      moi: "Oui, avec plaisir. Quel jour vous convient le mieux ?",
      oral: "Oui, avec plaisir. Quel jour ça vous arrange ?",
      darija: "آه، بكل فرح. أشنو النهار اللي يناسبك كتر؟",
      pron: "وي، أفيك بليزير. كيل جور فو كونفيان لو ميو؟",
      chunks: ["Oui, avec plaisir.", "Quel jour", "vous convient le mieux ?"],
      keywords: ["plaisir", "jour"],
    },
    cv: {
      id: "branche", kind: "branche",
      recruteur: "Envoyez d'abord votre CV, s'il vous plaît.",
      recruteurDarija: "صيفط بعدا CV ديالك، عافاك.",
      moi: "D'accord. À quelle adresse, s'il vous plaît ?",
      oral: "D'accord, à quelle adresse ?",
      darija: "واخا. لأي عنوان، عافاك؟",
      pron: "داكور. آ كيل أدريس، سيل فو بليه؟",
      chunks: ["D'accord.", "À quelle adresse,", "s'il vous plaît ?"],
      keywords: ["adresse"], key: true,
    },
    rappel: {
      id: "branche", kind: "branche",
      recruteur: "Le responsable n'est pas là aujourd'hui.",
      recruteurDarija: "المسؤول ما كاينش اليوم.",
      moi: "D'accord. Quand est-ce que je peux vous rappeler ?",
      oral: "D'accord, je peux vous rappeler quand ?",
      darija: "واخا. إمتى نقدر نعاود نعيّط ليك؟",
      pron: "داكور. كون إيس كو جو بو فو رابليه؟",
      chunks: ["D'accord.", "Quand est-ce que", "je peux vous rappeler ?"],
      keywords: ["rappeler"], key: true,
    },
  };
  const suivi: Record<EntretienEnding, EntretienStep> = {
    entretien: {
      id: "suivi", kind: "suivi",
      recruteur: "Passez le matin, avec votre CV. Demandez-moi à l'accueil.",
      recruteurDarija: "جي في الصباح، مع CV ديالك. سول عليّا في الاستقبال.",
      moi: "Parfait, je viendrai avec mon CV. Merci beaucoup.",
      oral: "Parfait, j'viendrai avec mon CV. Merci beaucoup.",
      darija: "مزيان، غادي نجي مع CV ديالي. شكرا بزاف.",
      chunks: ["Parfait,", "je viendrai avec mon CV.", "Merci beaucoup."],
      keywords: ["viendrai", "CV", "Merci"],
    },
    cv: {
      id: "suivi", kind: "suivi",
      recruteur: "À l'adresse e-mail sur notre site. On vous rappellera.",
      recruteurDarija: "لعنوان الإيميل اللي في السيت ديالنا. غادي نعيّطو ليك.",
      moi: "Je l'envoie aujourd'hui. Quand est-ce que je peux vous rappeler ?",
      oral: "Je l'envoie aujourd'hui. Je peux vous rappeler quand ?",
      darija: "غادي نصيفطو اليوم. إمتى نقدر نعاود نعيّط ليك؟",
      pron: "جو لونفوا أوجوردوي. كون إيس كو جو بو فو رابليه؟",
      chunks: ["Je l'envoie aujourd'hui.", "Quand est-ce que", "je peux vous rappeler ?"],
      keywords: ["envoie", "rappeler"], key: true,
    },
    rappel: {
      id: "suivi", kind: "suivi",
      recruteur: "Rappelez la semaine prochaine, le matin.",
      recruteurDarija: "عاود عيّط السيمانة الجاية، في الصباح.",
      moi: "D'accord, je vous rappelle la semaine prochaine. Merci.",
      oral: "D'accord, je vous rappelle la semaine prochaine. Merci.",
      darija: "واخا، غادي نعاود نعيّط ليك السيمانة الجاية. شكرا.",
      chunks: ["D'accord,", "je vous rappelle", "la semaine prochaine.", "Merci."],
      keywords: ["rappelle", "semaine"],
    },
  };

  return [
    {
      id: "bonjour",
      recruteur: c.ouverture[0], recruteurDarija: c.ouverture[1],
      moi: c.premier[0], oral: c.premier[1], darija: c.premier[2],
      pron: "بونجور، جو مابيل آدم. جو شيرش أون ترافاي.",
      chunks: c.premier[0].split(". ").map((s, i, a) => (i < a.length - 1 ? s + "." : s)),
      keywords: ["Bonjour", "cherche"], key: true,
    },
    {
      id: "ville",
      recruteur: "Vous habitez où ?", recruteurDarija: "فين ساكن؟",
      moi: "J'habite à {ville}. Je peux me déplacer en transports.",
      oral: "J'habite à {ville}, j'peux venir en transports.",
      darija: "ساكن في {ville}. نقدر نتنقل بالمواصلات.",
      pron: "جابيت آ {ville}. جو بو مو ديبلاسي أون ترانسبور.",
      chunks: ["J'habite à {ville}.", "Je peux me déplacer", "en transports."],
      keywords: ["habite", "transports"],
    },
    {
      id: "experience",
      recruteur: "Vous avez de l'expérience ?", recruteurDarija: "واش عندك تجربة؟",
      moi: c.experience[0], oral: c.experience[1], darija: c.experience[2],
      chunks: c.experience[0].split(". ").map((s, i, a) => (i < a.length - 1 ? s + "." : s)),
      keywords: ["déjà", "travaillé"], key: true,
    },
    {
      id: "taches",
      recruteur: "Qu'est-ce que vous savez faire ?", recruteurDarija: "أشنو كتعرف تدير؟",
      moi: c.taches[0], oral: c.taches[1], darija: c.taches[2],
      chunks: c.taches[0].split(", ").map((s, i, a) => (i < a.length - 1 ? s + "," : s)),
      keywords: [],
    },
    {
      id: "equipement",
      recruteur: "Vous connaissez nos machines ?", recruteurDarija: "واش كتعرف الماكينات ديالنا؟",
      moi: c.equipement[0], oral: c.equipement[1], darija: c.equipement[2],
      pron: "أو ماروك، جو لافي سوفان آ لا مان. جو نو كوني با أونكور فوتر ماشين. مونتري-موا أون فوا، جابراند فيت.",
      chunks: ["Au Maroc, je lavais souvent à la main.", "Je ne connais pas encore votre machine.", "Montrez-moi une fois, j'apprends vite."],
      keywords: ["Maroc", "machine", "apprends"], key: true,
    },
    {
      id: "disponible",
      recruteur: "Vous êtes disponible quand ?", recruteurDarija: "إمتى تقدر تبدا؟",
      moi: "{disponibilites}",
      oral: "{disponibilites}",
      darija: "التوقيت اللي تقدر تخدم فيه (بدّلو في البروفيل ديال هاد القسم).",
      pron: "جو سوي ديسبونيبل.",
      chunks: ["{disponibilites}"],
      keywords: ["disponible"], key: true,
    },
    {
      id: "horaires",
      recruteur: c.horairesQ[0], recruteurDarija: c.horairesQ[1],
      moi: "Oui, je suis motivé, sérieux et ponctuel.",
      oral: "Oui, je suis motivé, sérieux et ponctuel.",
      darija: "آه، أنا متحمس، جدي وكنوصل في الوقت.",
      pron: "وي، جو سوي موتيفي، سيريو إي بونكتويل.",
      chunks: ["Oui, je suis motivé,", "sérieux et ponctuel."],
      keywords: ["motivé", "ponctuel"], key: true,
    },
    {
      id: "visa", kind: "visa",
      recruteur: VISA_Q[0], recruteurDarija: VISA_Q[1],
      // model depends on explicit profile opt-in (lib/entretien.ts)
      moi: "Je peux vous montrer mes documents.",
      oral: "Je peux vous montrer mes documents.",
      darija: "نقدر نوريك الوثائق ديالي.",
      chunks: ["Je peux vous montrer", "mes documents."],
      keywords: ["montrer", "documents"], key: true,
    },
    {
      id: "demande", kind: "demande",
      recruteur: "D'accord, je note votre demande.", recruteurDarija: "واخا، غادي نسجل الطلب ديالك.",
      moi: DEMANDE,
      oral: "Est-ce que je peux passer pour un entretien cette semaine ?",
      darija: "واش نقدر نجي ندير entretien هاد السيمانة؟",
      pron: "إيس كو جو بو باسي بور أون أونترتيان سيت سومين؟",
      chunks: ["Est-ce que je peux passer", "pour un entretien", "cette semaine ?"],
      keywords: ["passer", "entretien", "semaine"], key: true,
    },
    branch[c.ending],
    suivi[c.ending],
    {
      id: "merci",
      recruteur: "Très bien. Bonne journée !", recruteurDarija: "مزيان. نهار سعيد!",
      moi: "Merci beaucoup pour votre temps. Bonne journée, au revoir.",
      oral: "Merci beaucoup pour votre temps. Bonne journée, au revoir !",
      darija: "شكرا بزاف على وقتك. نهار سعيد، بالسلامة.",
      pron: "ميرسي بوكو بور فوتر تون. بون جورني، أو روفوار.",
      chunks: ["Merci beaucoup", "pour votre temps.", "Bonne journée, au revoir."],
      keywords: ["Merci", "journée"],
    },
  ];
}

const ROLES: RoleCfg[] = [
  {
    id: "agence-nettoyage",
    titleFr: "J'appelle une agence de nettoyage",
    titleDarija: "كنعيّط لوكالة nettoyage وكنطلب entretien",
    poste: "agent de nettoyage", lieu: "agence de nettoyage", ending: "cv",
    ouverture: ["Bonjour, agence de nettoyage, je vous écoute.", "سلام، وكالة nettoyage، كنسمعك."],
    premier: [
      "Bonjour, je m'appelle {prenom}. Je cherche un travail en nettoyage.",
      "Bonjour, c'est {prenom}. J'cherche un travail en nettoyage.",
      "سلام، سميتي {prenom}. كنقلب على خدمة في nettoyage.",
    ],
    experience: [
      "Oui, j'ai déjà travaillé en nettoyage et en hôtel. Je connais le travail.",
      "Oui, j'ai déjà bossé en nettoyage et en hôtel.",
      "آه، خدمت قبل في nettoyage وفي أوتيل. كنعرف الخدمة.",
    ],
    taches: [
      "Je sais nettoyer les bureaux, les sols et les sanitaires, et suivre les consignes.",
      "Je sais nettoyer les bureaux, les sols, les sanitaires.",
      "كنعرف ننظف البيروات، الأرض والطواليطات، وكنتبع التعليمات.",
    ],
    equipement: [
      "Au Maroc, je lavais souvent à la main. Je ne connais pas encore votre machine. Montrez-moi une fois, j'apprends vite.",
      "Au Maroc, je lavais à la main. Votre machine, je la connais pas encore. Montrez-moi une fois, j'apprends vite.",
      "في المغرب كنت كنغسل بزاف باليد. ما كنعرفش الماكينة ديالكم بعدا. ورّيني مرة وحدة، كنتعلم بالزربة.",
    ],
    horairesQ: ["Vous pouvez travailler tôt le matin ?", "تقدر تخدم بكري في الصباح؟"],
  },
  {
    id: "restaurant-plongeur",
    titleFr: "J'entre dans un restaurant : poste de plongeur",
    titleDarija: "كندخل لمطعم وكنطلب نهضر مع المسؤول",
    poste: "plongeur / aide de cuisine", lieu: "restaurant", ending: "rappel",
    ouverture: ["Bonjour, je peux vous aider ?", "سلام، نقدر نعاونك؟"],
    premier: [
      "Bonjour, je m'appelle {prenom}. Je cherche un poste de plongeur. Je peux parler au responsable ?",
      "Bonjour, c'est {prenom}. J'cherche un poste de plongeur. Je peux voir le responsable ?",
      "سلام، سميتي {prenom}. كنقلب على poste ديال plongeur. نقدر نهضر مع المسؤول؟",
    ],
    experience: [
      "Oui, j'ai déjà travaillé comme plongeur et aide de cuisine, pendant de gros services.",
      "Oui, j'ai déjà fait la plonge et un peu de cuisine, pendant de gros services.",
      "آه، خدمت قبل plongeur ومساعد في الكوزينة، في خدمات كبار.",
    ],
    taches: [
      "Je sais faire la plonge, la mise en place, dégraisser et sortir les déchets.",
      "La plonge, la mise en place, dégraisser, les déchets — je sais faire.",
      "كنعرف ندير la plonge، mise en place، dégraisser ونخرج الزبل.",
    ],
    equipement: [
      "Au Maroc, je lavais souvent à la main. Je ne connais pas encore votre machine. Montrez-moi une fois, j'apprends vite.",
      "Au Maroc, je lavais à la main. Votre machine, je la connais pas encore. Montrez-moi une fois, j'apprends vite.",
      "في المغرب كنت كنغسل الماعن والكيسان باليد. ما كنعرفش الماكينة ديالكم بعدا. ورّيني مرة وحدة، كنتعلم بالزربة.",
    ],
    horairesQ: ["Vous pouvez travailler le soir et le week-end ?", "تقدر تخدم بالليل وفي الويكاند؟"],
  },
  {
    id: "interim-preparateur",
    titleFr: "J'appelle une agence d'intérim : préparateur de commandes",
    titleDarija: "كنعيّط لوكالة intérim على mission préparateur",
    poste: "préparateur de commandes", lieu: "agence d'intérim", ending: "entretien",
    ouverture: ["Bonjour, agence d'intérim, je vous écoute.", "سلام، وكالة intérim، كنسمعك."],
    premier: [
      "Bonjour, je m'appelle {prenom}. Je cherche une mission de préparateur de commandes.",
      "Bonjour, c'est {prenom}. J'cherche une mission de préparateur de commandes.",
      "سلام، سميتي {prenom}. كنقلب على mission ديال préparateur de commandes.",
    ],
    experience: [
      "Oui, j'ai déjà travaillé en livraison. Je vérifiais les commandes avant le départ.",
      "Oui, j'ai déjà fait de la livraison. Je vérifiais les commandes.",
      "آه، خدمت قبل في التوصيل. كنت كنراقب les commandes قبل ما نخرج.",
    ],
    taches: [
      "Je sais préparer les commandes, vérifier les produits et respecter les délais.",
      "Préparer les commandes, vérifier, respecter les délais — je sais faire.",
      "كنعرف نوجد les commandes، نراقب السلعة ونحترم الوقت.",
    ],
    equipement: [
      "Au Maroc, je travaillais avec le papier. Je ne connais pas encore votre application. Montrez-moi une fois, j'apprends vite.",
      "Au Maroc, c'était le papier. Votre appli, je la connais pas encore. Montrez-moi une fois, j'apprends vite.",
      "في المغرب كنت خدام بالورق. ما كنعرفش التطبيق ديالكم بعدا. ورّيني مرة وحدة، كنتعلم بالزربة.",
    ],
    horairesQ: ["Vous pouvez commencer tôt et porter des charges ?", "تقدر تبدا بكري وتهز الثقل؟"],
  },
  {
    id: "hotel-nuit-lingerie",
    titleFr: "Hôtel : équipier de nuit et lingerie",
    titleDarija: "أوتيل: équipier de nuit و lingerie",
    poste: "équipier de nuit / lingerie", lieu: "hôtel", ending: "cv",
    ouverture: ["Bonjour, hôtel, je vous écoute.", "سلام، الأوتيل، كنسمعك."],
    premier: [
      "Bonjour, je m'appelle {prenom}. Je cherche un poste d'équipier de nuit.",
      "Bonjour, c'est {prenom}. J'cherche un poste d'équipier de nuit.",
      "سلام، سميتي {prenom}. كنقلب على poste ديال équipier de nuit.",
    ],
    experience: [
      "Oui, j'ai déjà travaillé de nuit en hôtel, et aussi en lingerie.",
      "Oui, j'ai déjà bossé de nuit en hôtel, et en lingerie.",
      "آه، خدمت قبل بالليل في أوتيل، وحتى في lingerie.",
    ],
    taches: [
      "Je sais répondre aux clients la nuit, laver, plier et compter le linge.",
      "Les clients la nuit, le linge à laver, plier, compter — je sais faire.",
      "كنعرف نجاوب الزبناء بالليل، نغسل ونطوي ونحسب le linge.",
    ],
    equipement: [
      "Au Maroc, les machines étaient différentes. Je ne connais pas encore les vôtres. Montrez-moi une fois, j'apprends vite.",
      "Au Maroc, les machines étaient pas les mêmes. Montrez-moi une fois, j'apprends vite.",
      "في المغرب الماكينات كانوا مختلفين. ما كنعرفش ديالكم بعدا. ورّيني مرة وحدة، كنتعلم بالزربة.",
    ],
    horairesQ: ["Vous pouvez travailler la nuit et le week-end ?", "تقدر تخدم بالليل وفي الويكاند؟"],
  },
  {
    id: "patisserie-vendeur",
    titleFr: "Pâtisserie : vendeur au comptoir",
    titleDarija: "Pâtisserie: بائع في comptoir",
    poste: "vendeur au comptoir", lieu: "pâtisserie", ending: "rappel",
    ouverture: ["Bonjour, je peux vous aider ?", "سلام، نقدر نعاونك؟"],
    premier: [
      "Bonjour, je m'appelle {prenom}. Je cherche un poste de vendeur au comptoir.",
      "Bonjour, c'est {prenom}. J'cherche un poste de vendeur au comptoir.",
      "سلام، سميتي {prenom}. كنقلب على poste ديال بائع في comptoir.",
    ],
    experience: [
      "Oui, j'ai déjà travaillé en pâtisserie. Je servais les clients au comptoir.",
      "Oui, j'ai déjà bossé en pâtisserie, au comptoir avec les clients.",
      "آه، خدمت قبل في pâtisserie. كنت كنخدم الزبناء في comptoir.",
    ],
    taches: [
      "Je sais accueillir les clients, tenir la caisse et remplir les vitrines.",
      "Accueillir les clients, la caisse, les vitrines — je sais faire.",
      "كنعرف نستقبل الزبناء، ندير la caisse ونعمر les vitrines.",
    ],
    equipement: [
      "Au Maroc, la caisse était différente. Je ne connais pas encore la vôtre. Montrez-moi une fois, j'apprends vite.",
      "Au Maroc, la caisse était pas la même. Montrez-moi une fois, j'apprends vite.",
      "في المغرب la caisse كانت مختلفة. ما كنعرفش ديالكم بعدا. ورّيني مرة وحدة، كنتعلم بالزربة.",
    ],
    horairesQ: ["Vous pouvez travailler le week-end ?", "تقدر تخدم في الويكاند؟"],
  },
  {
    id: "livreur-coursier",
    titleFr: "Livreur coursier : j'appelle pour un poste",
    titleDarija: "Livreur: كنعيّط على poste",
    poste: "livreur coursier", lieu: "entreprise de livraison", ending: "entretien",
    ouverture: ["Bonjour, je vous écoute.", "سلام، كنسمعك."],
    premier: [
      "Bonjour, je m'appelle {prenom}. Je cherche un poste de livreur coursier.",
      "Bonjour, c'est {prenom}. J'cherche un poste de livreur.",
      "سلام، سميتي {prenom}. كنقلب على poste ديال livreur.",
    ],
    experience: [
      "Oui, j'ai déjà travaillé comme livreur. Je livrais en ville, dans les délais.",
      "Oui, j'ai déjà fait livreur en ville, toujours dans les délais.",
      "آه، خدمت قبل livreur. كنت كنوصل في المدينة، في الوقت.",
    ],
    taches: [
      "Je sais vérifier les commandes, encaisser les clients et tenir les bons de livraison.",
      "Vérifier les commandes, encaisser, les bons de livraison — je sais faire.",
      "كنعرف نراقب les commandes، نخلّص الزبناء ونشد les bons de livraison.",
    ],
    equipement: [
      "Au Maroc, je travaillais avec le papier. Je ne connais pas encore votre application. Montrez-moi une fois, j'apprends vite.",
      "Au Maroc, c'était le papier. Votre appli, je la connais pas encore. Montrez-moi une fois, j'apprends vite.",
      "في المغرب كنت خدام بالورق. ما كنعرفش التطبيق ديالكم بعدا. ورّيني مرة وحدة، كنتعلم بالزربة.",
    ],
    horairesQ: ["Vous connaissez bien la ville ?", "واش كتعرف المدينة مزيان؟"],
  },
  {
    id: "etudiant-polyvalent",
    titleFr: "Étudiant : emploi polyvalent à temps partiel",
    titleDarija: "طالب: خدمة polyvalent بوقت جزئي",
    poste: "employé polyvalent (temps partiel)", lieu: "magasin / restaurant", ending: "cv",
    ouverture: ["Bonjour, je vous écoute.", "سلام، كنسمعك."],
    premier: [
      "Bonjour, je m'appelle {prenom}. Je suis étudiant et je cherche un travail à temps partiel.",
      "Bonjour, c'est {prenom}. Je suis étudiant, j'cherche un travail à temps partiel.",
      "سلام، سميتي {prenom}. أنا طالب وكنقلب على خدمة بوقت جزئي.",
    ],
    experience: [
      "Oui, j'ai déjà travaillé en restauration, en vente et en livraison. Je suis polyvalent.",
      "Oui, j'ai déjà fait resto, vente et livraison. Je suis polyvalent.",
      "آه، خدمت قبل في المطاعم، البيع والتوصيل. أنا polyvalent.",
    ],
    taches: [
      "Je sais passer d'une tâche à l'autre et suivre des consignes précises.",
      "Je passe d'une tâche à l'autre, je suis les consignes.",
      "كنعرف نبدل من خدمة لخدمة وكنتبع التعليمات بالضبط.",
    ],
    equipement: [
      "Je ne connais pas encore vos machines. Montrez-moi une fois, j'apprends vite.",
      "Vos machines, je les connais pas encore. Montrez-moi une fois, j'apprends vite.",
      "ما كنعرفش الماكينات ديالكم بعدا. ورّيني مرة وحدة، كنتعلم بالزربة.",
    ],
    horairesQ: ["Vos horaires sont compatibles avec vos études ?", "واش التوقيت ديالك متوافق مع القراية؟"],
  },
];

export const entretienDialogues: EntretienDialogue[] = ROLES.map((c) => ({
  id: c.id,
  titleFr: c.titleFr,
  titleDarija: c.titleDarija,
  poste: c.poste,
  lieu: c.lieu,
  ending: c.ending,
  steps: steps(c),
}));

export const VISA_LINE =
  "J'ai un visa étudiant qui vaut titre de séjour. Il est validé. Je peux vous montrer mon visa et la confirmation de validation.";
export const DEMANDE_ENTRETIEN = DEMANDE;
