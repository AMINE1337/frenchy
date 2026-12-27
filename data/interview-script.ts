/**
 * جمل المقابلة بصوتي — exact first-person interview-day script.
 * Learner chose exact sentences read in his own voice over
 * approximate real-voice lines (2026-12-27). No model audio,
 * no synthetic voice: he reads, records himself, listens back.
 * Levels lengthen: A1 short, A2/B1/B2 longer. No line repeats
 * within or across levels (test-enforced).
 */
export type InterviewLevel = "A1" | "A2" | "B1" | "B2";

export interface InterviewChapter {
  id: string;
  titleDarija: string;
  titleEnglish: string;
  titleFrench: string;
}

export const INTERVIEW_CHAPTERS: InterviewChapter[] = [
  { id: "morning", titleDarija: "الصباح في الدار", titleEnglish: "Morning at home", titleFrench: "Le matin à la maison" },
  { id: "train", titleDarija: "الخروج والقطار والوصول", titleEnglish: "Leaving, train, arrival", titleFrench: "Départ, train, arrivée" },
  { id: "tour", titleDarija: "الجولة والسلامة", titleEnglish: "Tour and safety", titleFrench: "Visite et sécurité" },
  { id: "experience", titleDarija: "تقديم راسي والتجربة", titleEnglish: "Presentation and experience", titleFrench: "Présentation et expérience" },
  { id: "availability", titleDarija: "المتاح والفرنسية والدافع", titleEnglish: "Availability, French, motivation", titleFrench: "Disponibilité, français, motivation" },
  { id: "contract", titleDarija: "عقد خمسة عشر يوما", titleEnglish: "The fifteen-day contract", titleFrench: "Le contrat de quinze jours" },
  { id: "cantinier", titleDarija: "المطعم المدرسي والنظافة والأطفال", titleEnglish: "School canteen, hygiene, children", titleFrench: "Cantine, hygiène, enfants" },
  { id: "closing", titleDarija: "الختام والرجوع", titleEnglish: "Closing and going home", titleFrench: "Fin et retour" },
];

export interface InterviewLine { chapter: string; fr: string }

const lines = (chapter: string, fr: string[]): InterviewLine[] => fr.map((text) => ({ chapter, fr: text }));

export const INTERVIEW_SCRIPT: Record<InterviewLevel, InterviewLine[]> = {
  A1: [
    ...lines("morning", [
      "Je me lève tôt aujourd'hui.",
      "Je me lave le visage et les mains.",
      "Je prépare mes documents et mon sac.",
    ]),
    ...lines("train", [
      "Je pars de la maison en avance.",
      "Je prends le train sans courir.",
      "J'arrive avant l'heure du rendez-vous.",
    ]),
    ...lines("tour", [
      "Je mets le gilet de sécurité.",
      "J'utilise le scanner doucement et correctement.",
      "Je porte les charges avec prudence.",
    ]),
    ...lines("experience", [
      "Je suis sérieux, calme et motivé.",
      "J'ai travaillé comme livreur au Maroc.",
      "J'ai travaillé comme plongeur en cuisine.",
      "J'ai aussi travaillé en hôtel et en pâtisserie.",
    ]),
    ...lines("availability", [
      "Je suis disponible immédiatement pour commencer.",
      "Je parle un peu français chaque jour.",
      "Je veux vraiment ce travail ici.",
    ]),
    ...lines("contract", [
      "Je lis le contrat lentement avant de signer.",
      "La mission dure quinze jours au début.",
      "Je pose mes questions avant la signature.",
    ]),
    ...lines("cantinier", [
      "Je me lave les mains très souvent.",
      "Je sers les enfants avec calme.",
      "Je nettoie les tables après le repas.",
    ]),
    ...lines("closing", [
      "Je remercie la personne pour la visite.",
      "Je demande la prochaine étape clairement.",
    ]),
  ],
  A2: [
    ...lines("morning", [
      "Je me réveille tôt parce que je ne veux pas arriver en retard.",
      "Je me lave, je m'habille proprement et je mange un petit déjeuner simple.",
      "Je vérifie mes documents, mon téléphone et l'adresse avant de partir.",
    ]),
    ...lines("train", [
      "Je quitte la maison avec assez de temps pour le trajet complet.",
      "Je prends le train, je regarde les arrêts et je reste calme.",
      "J'arrive en avance, donc je peux respirer et préparer ma présentation.",
    ]),
    ...lines("tour", [
      "Pendant la visite, je mets les chaussures de sécurité et le gilet.",
      "Je regarde comment le scanner fonctionne et je pose des questions simples.",
      "Je porte les charges lourdes avec les jambes pour protéger mon dos.",
    ]),
    ...lines("experience", [
      "Je me présente simplement : je suis motivé, ponctuel et j'aime travailler en équipe.",
      "Comme livreur, je vérifiais les commandes et je respectais toujours les délais.",
      "Comme plongeur, je travaillais vite pendant les services avec beaucoup de clients.",
      "En hôtel et en pâtisserie, je servais les clients avec patience et politesse.",
    ]),
    ...lines("availability", [
      "Je suis disponible immédiatement, la semaine et aussi le week-end si besoin.",
      "Mon français est encore simple, mais je comprends les consignes et j'apprends vite.",
      "Je veux ce poste parce que je cherche un travail stable et sérieux.",
    ]),
    ...lines("contract", [
      "Avant de signer, je lis les horaires, le salaire et les dates du contrat.",
      "La première mission dure quinze jours, et je veux bien la réussir.",
      "Si je ne comprends pas un mot, je demande une explication avant de signer.",
    ]),
    ...lines("cantinier", [
      "À la cantine, je me lave les mains avant de toucher la nourriture.",
      "Je sers les enfants calmement et je fais attention aux allergies signalées.",
      "Après le repas, je nettoie les tables et je range la salle proprement.",
    ]),
    ...lines("closing", [
      "À la fin, je remercie la personne et je dis au revoir poliment.",
      "Je rentre à la maison content parce que je sais quoi préparer demain.",
    ]),
  ],
  B1: [
    ...lines("morning", [
      "Je me lève tôt, je me prépare calmement et je relis mes réponses parce que je veux arriver confiant à l'entretien.",
      "Après m'être lavé le visage et les mains, je choisis des vêtements propres et je prépare un petit déjeuner léger.",
      "Avant de partir, je vérifie encore mes documents, l'adresse exacte et le temps nécessaire pour ne rien oublier d'important.",
    ]),
    ...lines("train", [
      "Je pars de chez moi avec une bonne marge, parce qu'un retard de train ne doit pas ruiner mon rendez-vous.",
      "Pendant le trajet, je répète ma présentation dans ma tête et je prépare les questions que je veux poser.",
      "Quand j'arrive sur place, je me présente à l'accueil poliment et j'attends calmement qu'on vienne me chercher.",
    ]),
    ...lines("tour", [
      "Pendant la visite de l'entrepôt, j'écoute toutes les consignes de sécurité et je reste dans les passages réservés aux piétons.",
      "Si je ne connais pas le scanner ou le transpalette, je le dis honnêtement et je demande qu'on me montre une fois.",
      "Je sais porter des charges, mais je fais attention à mon dos et je demande de l'aide quand c'est trop lourd.",
    ]),
    ...lines("experience", [
      "Je peux me présenter en quelques mots : je suis sérieux, ponctuel, calme sous la pression et habitué au travail physique.",
      "Quand j'étais livreur, je vérifiais chaque commande, je suivais les délais et je gardais le contact avec les clients.",
      "Comme plongeur et aide de cuisine, je travaillais pendant des services très rapides sans perdre le rythme ni la propreté.",
      "Mon expérience en hôtel la nuit et en pâtisserie m'a appris la patience, le service client et le travail en équipe.",
    ]),
    ...lines("availability", [
      "Je suis disponible immédiatement et je peux travailler le matin, le soir ou le week-end selon les besoins du poste.",
      "Mon français n'est pas encore parfait, mais je comprends les consignes importantes et je progresse chaque jour en parlant.",
      "Je veux vraiment ce travail parce que je cherche une mission sérieuse où je peux montrer que je suis fiable.",
    ]),
    ...lines("contract", [
      "Avant de signer la mission de quinze jours, je veux relire les horaires, le salaire, les pauses et la date de début.",
      "Si le travail se passe bien pendant ces quinze jours, j'aimerais beaucoup continuer et peut-être renouveler la mission ensuite.",
      "Je peux montrer mes documents quand on me les demande, et je pose mes questions avant de signer quoi que ce soit.",
    ]),
    ...lines("cantinier", [
      "À la cantine scolaire, l'hygiène est très importante pour moi : je me lave les mains et je porte des gants si nécessaire.",
      "Avec les enfants, je reste calme et patient, et si un enfant est malade ou allergique, je préviens le responsable tout de suite.",
      "Après le service, je nettoie les tables, je fais la plonge et je laisse la salle propre pour le lendemain.",
    ]),
    ...lines("closing", [
      "À la fin de l'entretien, je remercie la personne pour son temps et je demande quand je recevrai une réponse.",
      "En rentrant à la maison, je note ce que j'ai appris pendant la visite pour être prêt le premier jour.",
    ]),
  ],
  B2: [
    ...lines("morning", [
      "Je me réveille tôt avec une idée claire de ma journée : me préparer sans stress, relire mes réponses et partir suffisamment tôt pour arriver serein.",
      "Après m'être lavé et habillé proprement, je prends un petit déjeuner léger parce que je sais que la visite et l'entretien demanderont de l'énergie.",
      "Je contrôle une dernière fois mes documents, mon itinéraire et mon téléphone, car je veux montrer dès l'arrivée que je suis organisé et ponctuel.",
    ]),
    ...lines("train", [
      "Je quitte la maison avec une marge confortable, de sorte que même si le train a du retard, je peux encore arriver avant l'heure prévue.",
      "Pendant le trajet, je me répète les réponses importantes : ma présentation, mon expérience, ma disponibilité et la raison pour laquelle je veux ce poste.",
      "En arrivant, je salue la personne à l'accueil avec politesse, je donne mon nom et j'explique calmement que je viens pour le rendez-vous.",
    ]),
    ...lines("tour", [
      "Pendant la visite de l'entrepôt, je fais très attention aux règles de sécurité, aux passages piétons et aux endroits où les chariots circulent rapidement.",
      "Si une machine comme le scanner ou le transpalette est nouvelle pour moi, je préfère le dire honnêtement : montrez-moi une fois et j'apprendrai vite.",
      "Je suis habitué au travail physique, mais je sais aussi qu'il faut porter les charges correctement et demander de l'aide plutôt que risquer un accident.",
    ]),
    ...lines("experience", [
      "Si on me demande de me présenter, je réponds simplement que je suis une personne sérieuse, motivée et habituée aux rythmes rapides, qui aime travailler en équipe.",
      "Mon expérience de livreur m'a appris à vérifier les commandes, à respecter les délais et à rester poli même quand un client est pressé ou mécontent.",
      "Comme plongeur et aide de cuisine, j'ai appris à garder le rythme pendant de gros services tout en respectant l'hygiène et l'organisation de la cuisine.",
      "Le travail de nuit en hôtel et le service en pâtisserie m'ont donné le sens du client, la patience et la capacité de rester calme dans les moments difficiles.",
    ]),
    ...lines("availability", [
      "Je suis disponible immédiatement, avec des horaires décalés, le soir ou le week-end, parce que je cherche un travail compatible avec mes études et ma vie ici.",
      "Je sais que mon français doit encore progresser, mais je comprends les consignes de sécurité, je pose des questions quand je ne comprends pas et j'apprends chaque jour.",
      "Ce qui me motive vraiment, c'est de prouver pendant la mission que je suis fiable, rapide et respectueux, afin de mériter de continuer après les quinze premiers jours.",
    ]),
    ...lines("contract", [
      "Avant de signer, je veux comprendre exactement les dates, les horaires, le salaire, les pauses et les conditions de renouvellement de cette mission de quinze jours.",
      "Si quelque chose dans le contrat n'est pas clair pour moi, je préfère poser la question tout de suite plutôt que signer sans avoir tout compris.",
      "Je peux présenter mes documents dès qu'on me les demande, et je suis prêt à commencer dès le premier jour à l'heure convenue avec l'équipe.",
    ]),
    ...lines("cantinier", [
      "Pour un poste en restauration scolaire, je sais que l'hygiène, le lavage des mains et le respect des règles alimentaires sont essentiels pour protéger la santé des enfants.",
      "Si un enfant refuse de manger, pleure ou semble malade, je reste calme, je ne décide jamais seul et je préviens immédiatement le responsable de la cantine.",
      "Après le service du midi, je participe au nettoyage des tables, à la plonge et au rangement, parce qu'une salle propre fait partie du travail bien fait.",
    ]),
    ...lines("closing", [
      "À la fin, je remercie sincèrement la personne pour la visite et pour ses explications, puis je demande quelle sera la prochaine étape et quand je saurai la réponse.",
      "En rentrant chez moi, je me sens plus confiant parce que je connais maintenant le lieu, le travail demandé et les réponses que je dois encore répéter à voix haute.",
    ]),
  ],
};

export const INTERVIEW_LEVELS: InterviewLevel[] = ["A1", "A2", "B1", "B2"];
