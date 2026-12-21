/**
 * CV-based job scripts (fictionalised): experience TYPES common for a
 * Moroccan job-seeker/student in France — pâtisserie counter, courier,
 * plongeur/aide cuisine, hotel night/laundry, versatile student.
 * Short A1-A2 lines to memorise. No real names, employers or contacts.
 * Smart honest equipment answers: say what you did in Morocco, admit the
 * new machine, ask to be shown once, promise to learn fast.
 */
import type { SpeakingScript } from "./speaking-scripts";

export const CV_ROLES = [
  { id: "patisserie", metier: "vendeur au comptoir", path: "retail", scriptId: "cv-patisserie" },
  { id: "livreur", metier: "livreur coursier", path: "logistique", scriptId: "cv-livreur" },
  { id: "plongeur", metier: "plongeur", path: "restaurant", scriptId: "cv-plongeur" },
  { id: "hotel-nuit", metier: "équipier de nuit", path: "hotel", scriptId: "cv-hotel-nuit" },
  { id: "etudiant-polyvalent", metier: "étudiant polyvalent", path: "etudiant", scriptId: "cv-etudiant-polyvalent" },
] as const;

export const cvScripts: SpeakingScript[] = 
[
  {
    "id": "cv-patisserie",
    "titleFr": "Vendeur pâtisserie : appel, entretien, premier jour",
    "titleDarija": "Vendeur pâtisserie: appel, entretien, nhar lawal",
    "titleEn": "Pastry counter seller: call, interview, first day",
    "emoji": "🥐",
    "situation": "entretien",
    "metier": "vendeur au comptoir",
    "path": "retail",
    "level": "A2",
    "introDarija": "Appel, entretien w nhar lawal f pâtisserie. Joumal 9sar, sahlin l l7ifd.",
    "introEn": "Call, interview and first day in a pastry shop. Short, easy lines.",
    "lines": [
      {
        "id": "cv-patisserie-01",
        "npc": "Bonjour, vous cherchez un vendeur ?",
        "npcDarija": "Salam, kat9albo 3la vendeur?",
        "npcEn": "Hello, are you looking for a seller?",
        "fr": "Bonjour, je suis {prenom}. Je cherche un poste de {metier}.",
        "oral": "Bonjour, moi c'est {prenom}, j'cherche un poste de {metier}.",
        "darija": "Salam, ana {prenom}. Kan9alleb 3la poste dyal {metier}.",
        "en": "Hello, I'm {prenom}. I'm looking for a {metier} job.",
        "frFacile": "Bonjour, mon nom est {prenom}. Je veux travailler comme {metier}.",
        "chunks": [
          "Bonjour,",
          "je suis {prenom}. Je cherche un poste de {metier}."
        ],
        "tense": "present",
        "keywords": [
          "cherche",
          "poste"
        ]
      },
      {
        "id": "cv-patisserie-02",
        "npc": "Vous êtes disponible quand ?",
        "npcDarija": "Imta nta disponible?",
        "npcEn": "When are you available?",
        "fr": "Je suis disponible immédiatement, semaine et week-end.",
        "oral": "J'suis dispo tout de suite, semaine et week-end.",
        "darija": "Ana disponible daba, semaine w week-end.",
        "en": "I am available immediately, weekdays and weekends.",
        "frFacile": "Je peux commencer maintenant, tous les jours.",
        "chunks": [
          "Je suis disponible immédiatement,",
          "semaine et week-end."
        ],
        "tense": "present",
        "keywords": [
          "disponible",
          "immédiatement"
        ]
      },
      {
        "id": "cv-patisserie-03",
        "npc": "Votre expérience ?",
        "npcDarija": "Chno expérience dyalek?",
        "npcEn": "Your experience?",
        "fr": "Au Maroc, je vendais au comptoir d'une pâtisserie.",
        "oral": "Au Maroc, j'vendais au comptoir d'une pâtisserie.",
        "darija": "F lmaghrib, kent kanbi3 f comptoir dyal pâtisserie.",
        "en": "In Morocco, I sold at a pastry shop counter.",
        "frFacile": "Avant, au Maroc, je travaillais dans une pâtisserie.",
        "chunks": [
          "Au Maroc,",
          "je vendais au comptoir d'une pâtisserie."
        ],
        "tense": "imparfait",
        "keywords": [
          "vendais",
          "comptoir"
        ]
      },
      {
        "id": "cv-patisserie-04",
        "npc": "Vous faisiez quoi exactement ?",
        "npcDarija": "Chno kent katdir b dabt?",
        "npcEn": "What exactly did you do?",
        "fr": "J'accueillais les clients et je conseillais les produits.",
        "oral": "J'accueillais les clients, j'conseillais les produits.",
        "darija": "Kent kansta9bel clients w kansa7hom b produits.",
        "en": "I welcomed customers and advised them on products.",
        "frFacile": "Je parlais avec les clients et je les aidais à choisir.",
        "chunks": [
          "J'accueillais les",
          "clients et",
          "je conseillais les produits."
        ],
        "tense": "imparfait",
        "keywords": [
          "clients",
          "conseillais"
        ]
      },
      {
        "id": "cv-patisserie-05",
        "npc": "Et la caisse ?",
        "npcDarija": "W la caisse?",
        "npcEn": "And the till?",
        "fr": "Je tenais la caisse et je vérifiais la fraîcheur.",
        "oral": "J'tenais la caisse et j'vérifiais la fraîcheur.",
        "darija": "Kent kankhdem b la caisse w kanchouf fraîcheur dyal produits.",
        "en": "I worked the till and checked product freshness.",
        "frFacile": "Je prenais l'argent et je regardais si les produits étaient frais.",
        "chunks": [
          "Je tenais la",
          "caisse et je",
          "vérifiais la fraîcheur."
        ],
        "tense": "imparfait",
        "keywords": [
          "caisse",
          "fraîcheur"
        ]
      },
      {
        "id": "cv-patisserie-06",
        "npc": "Notre caisse est différente, vous savez ?",
        "npcDarija": "La caisse dyalna mkhtalfa, 3arf?",
        "npcEn": "Our till is different, you know?",
        "fr": "Je ne connais pas encore votre caisse.",
        "oral": "J'connais pas encore votre caisse.",
        "darija": "Ba9i ma kan3rafch la caisse dyalkom.",
        "en": "I don't know your till yet.",
        "frFacile": "Votre caisse est nouvelle pour moi.",
        "chunks": [
          "Je ne",
          "connais pas",
          "encore votre caisse."
        ],
        "tense": "present",
        "keywords": [
          "connais",
          "caisse"
        ]
      },
      {
        "id": "cv-patisserie-07",
        "npc": "Ce n'est pas un problème ?",
        "npcDarija": "Machi mochkil?",
        "npcEn": "Is that a problem?",
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montrez-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "en": "Show me once, I learn fast.",
        "frFacile": "Expliquez-moi une fois. Après, je sais faire.",
        "chunks": [
          "Montrez-moi une fois,",
          "j'apprends vite."
        ],
        "tense": "imperatif",
        "keywords": [
          "Montrez-moi",
          "vite"
        ]
      },
      {
        "id": "cv-patisserie-08",
        "npc": "Pourquoi vous ?",
        "npcDarija": "3lach nta?",
        "npcEn": "Why you?",
        "fr": "Je suis motivé, sérieux et ponctuel.",
        "oral": "J'suis motivé, sérieux, toujours à l'heure.",
        "darija": "Ana motivé, sérieux w dima f lwa9t.",
        "en": "I am motivated, serious and punctual.",
        "frFacile": "Je veux ce travail. Je suis sérieux. Je suis à l'heure.",
        "chunks": [
          "Je suis motivé,",
          "sérieux et ponctuel."
        ],
        "tense": "present",
        "keywords": [
          "motivé",
          "ponctuel"
        ]
      },
      {
        "id": "cv-patisserie-09",
        "npc": "Vous pouvez commencer demain ?",
        "npcDarija": "T9der tbda ghadda?",
        "npcEn": "Can you start tomorrow?",
        "fr": "Oui, je peux commencer demain matin.",
        "oral": "Oui, j'peux commencer demain matin.",
        "darija": "Iyeh, ne9der nbda ghadda sbah.",
        "en": "Yes, I can start tomorrow morning.",
        "frFacile": "Oui, demain matin, je suis là.",
        "chunks": [
          "Oui,",
          "je peux commencer demain matin."
        ],
        "tense": "futurSimple",
        "keywords": [
          "commencer",
          "demain"
        ]
      },
      {
        "id": "cv-patisserie-10",
        "npc": "Premier jour : la vitrine, s'il vous plaît.",
        "npcDarija": "Nhar lawal: la vitrine, 3afak.",
        "npcEn": "First day: the display window, please.",
        "fr": "D'accord, je range la vitrine maintenant.",
        "oral": "D'accord, j'range la vitrine tout de suite.",
        "darija": "Wakha, ghadi nrattab la vitrine daba.",
        "en": "Okay, I'll arrange the display window now.",
        "frFacile": "Oui, je mets les produits dans la vitrine.",
        "chunks": [
          "D'accord,",
          "je range la vitrine maintenant."
        ],
        "tense": "present",
        "keywords": [
          "range",
          "vitrine"
        ]
      },
      {
        "id": "cv-patisserie-11",
        "npc": "Un client attend.",
        "npcDarija": "Client kaytsenna.",
        "npcEn": "A customer is waiting.",
        "fr": "Bonjour madame, je peux vous aider ?",
        "oral": "Bonjour madame, j'peux vous aider ?",
        "darija": "Salam madame, ne9der n3awnek?",
        "en": "Hello madam, can I help you?",
        "frFacile": "Bonjour madame, vous voulez quoi ?",
        "chunks": [
          "Bonjour madame,",
          "je peux vous aider ?"
        ],
        "tense": "present",
        "keywords": [
          "Bonjour",
          "aider"
        ]
      },
      {
        "id": "cv-patisserie-12",
        "npc": "Donnez-moi votre numéro.",
        "npcDarija": "3tini numéro dyalek.",
        "npcEn": "Give me your number.",
        "fr": "Mon numéro est le {telephone}. Merci beaucoup.",
        "oral": "Mon numéro, c'est le {telephone}. Merci !",
        "darija": "Numéro dyali howa {telephone}. Choukran bzaf.",
        "en": "My number is {telephone}. Thank you very much.",
        "frFacile": "Voici mon numéro : {telephone}.",
        "chunks": [
          "Mon numéro",
          "est le",
          "{telephone}. Merci beaucoup."
        ],
        "tense": "present",
        "keywords": [
          "numéro",
          "Merci"
        ]
      }
    ]
  },
  {
    "id": "cv-livreur",
    "titleFr": "Livreur coursier : appel, entretien, premier jour",
    "titleDarija": "Livreur: appel, entretien, nhar lawal",
    "titleEn": "Delivery courier: call, interview, first day",
    "emoji": "🛵",
    "situation": "entretien",
    "metier": "livreur coursier",
    "path": "logistique",
    "level": "A2",
    "introDarija": "Appel, entretien w nhar lawal dyal livreur. Joumal 9sar w wadhin.",
    "introEn": "Call, interview and first day as a courier. Short, clear lines.",
    "lines": [
      {
        "id": "cv-livreur-01",
        "npc": "Bonjour, pour le poste de livreur ?",
        "npcDarija": "Salam, 3la poste dyal livreur?",
        "npcEn": "Hello, about the courier job?",
        "fr": "Bonjour, je suis {prenom}. Je cherche un poste de {metier}.",
        "oral": "Bonjour, moi c'est {prenom}, j'cherche un poste de {metier}.",
        "darija": "Salam, ana {prenom}. Kan9alleb 3la poste dyal {metier}.",
        "en": "Hello, I'm {prenom}. I'm looking for a {metier} job.",
        "frFacile": "Bonjour, mon nom est {prenom}. Je veux travailler comme {metier}.",
        "chunks": [
          "Bonjour,",
          "je suis {prenom}. Je cherche un poste de {metier}."
        ],
        "tense": "present",
        "keywords": [
          "cherche",
          "poste"
        ]
      },
      {
        "id": "cv-livreur-02",
        "npc": "Vous connaissez la ville ?",
        "npcDarija": "Kat3raf lmdina?",
        "npcEn": "Do you know the city?",
        "fr": "Je me déplace en transports, je connais les adresses.",
        "oral": "J'me déplace en transports, j'connais les adresses.",
        "darija": "Kantna99al b transports w kan3raf les adresses.",
        "en": "I travel by public transport and I know addresses.",
        "frFacile": "Je prends le métro et le bus. Je trouve les adresses.",
        "chunks": [
          "Je me déplace en transports,",
          "je connais les adresses."
        ],
        "tense": "present",
        "keywords": [
          "transports",
          "adresses"
        ]
      },
      {
        "id": "cv-livreur-03",
        "npc": "Votre expérience ?",
        "npcDarija": "Chno expérience dyalek?",
        "npcEn": "Your experience?",
        "fr": "Au Maroc, je livrais des commandes chaque jour.",
        "oral": "Au Maroc, j'livrais des commandes tous les jours.",
        "darija": "F lmaghrib, kent kanwessel commandes koul nhar.",
        "en": "In Morocco, I delivered orders every day.",
        "frFacile": "Avant, au Maroc, je donnais les commandes aux clients.",
        "chunks": [
          "Au Maroc,",
          "je livrais des commandes chaque jour."
        ],
        "tense": "imparfait",
        "keywords": [
          "livrais",
          "commandes"
        ]
      },
      {
        "id": "cv-livreur-04",
        "npc": "Vous faisiez quoi avant de partir ?",
        "npcDarija": "Chno kent katdir 9bel ma temchi?",
        "npcEn": "What did you do before leaving?",
        "fr": "Je vérifiais chaque commande avant de partir.",
        "oral": "J'vérifiais chaque commande avant de partir.",
        "darija": "Kent kan2akked koul commande 9bel ma nemchi.",
        "en": "I checked every order before leaving.",
        "frFacile": "Je regardais la commande. Après, je partais.",
        "chunks": [
          "Je vérifiais",
          "chaque commande",
          "avant de partir."
        ],
        "tense": "imparfait",
        "keywords": [
          "vérifiais",
          "commande"
        ]
      },
      {
        "id": "cv-livreur-05",
        "npc": "Et les délais ?",
        "npcDarija": "W les délais?",
        "npcEn": "And deadlines?",
        "fr": "Je livrais à l'heure, je respectais les délais.",
        "oral": "J'livrais à l'heure, j'respectais les délais.",
        "darija": "Kent kanwessel f lwa9t w kan7tarem les délais.",
        "en": "I delivered on time and respected deadlines.",
        "frFacile": "Les clients recevaient la commande à l'heure.",
        "chunks": [
          "Je livrais à l'heure,",
          "je respectais les délais."
        ],
        "tense": "imparfait",
        "keywords": [
          "livrais",
          "délais"
        ]
      },
      {
        "id": "cv-livreur-06",
        "npc": "Vous encaissiez aussi ?",
        "npcDarija": "Kent katst9bel lflouss tani?",
        "npcEn": "Did you take payment too?",
        "fr": "Oui, j'encaissais et je signais les bons.",
        "oral": "Oui, j'encaissais et j'signais les bons.",
        "darija": "Iyeh, kent kanst9bel lflouss w kansinyi les bons.",
        "en": "Yes, I took payment and signed the delivery notes.",
        "frFacile": "Je prenais l'argent et je signais le papier.",
        "chunks": [
          "Oui,",
          "j'encaissais et je signais les bons."
        ],
        "tense": "imparfait",
        "keywords": [
          "bons",
          "signais"
        ]
      },
      {
        "id": "cv-livreur-07",
        "npc": "Ici, tout est sur l'application.",
        "npcDarija": "Hna, koulchi f l'application.",
        "npcEn": "Here, everything is on the app.",
        "fr": "Je ne connais pas encore votre application.",
        "oral": "J'connais pas encore votre appli.",
        "darija": "Ba9i ma kan3rafch l'application dyalkom.",
        "en": "I don't know your app yet.",
        "frFacile": "Votre application est nouvelle pour moi.",
        "chunks": [
          "Je ne",
          "connais pas",
          "encore votre application."
        ],
        "tense": "present",
        "keywords": [
          "connais",
          "application"
        ]
      },
      {
        "id": "cv-livreur-08",
        "npc": "Ça va aller ?",
        "npcDarija": "Ghadi ykoun mzyan?",
        "npcEn": "Will it be okay?",
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montrez-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "en": "Show me once, I learn fast.",
        "frFacile": "Expliquez-moi une fois. Après, je sais faire.",
        "chunks": [
          "Montrez-moi une fois,",
          "j'apprends vite."
        ],
        "tense": "imperatif",
        "keywords": [
          "Montrez-moi",
          "vite"
        ]
      },
      {
        "id": "cv-livreur-09",
        "npc": "Pourquoi vous ?",
        "npcDarija": "3lach nta?",
        "npcEn": "Why you?",
        "fr": "Je suis motivé, sérieux et ponctuel.",
        "oral": "J'suis motivé, sérieux, toujours à l'heure.",
        "darija": "Ana motivé, sérieux w dima f lwa9t.",
        "en": "I am motivated, serious and punctual.",
        "frFacile": "Je veux ce travail. Je suis sérieux. Je suis à l'heure.",
        "chunks": [
          "Je suis motivé,",
          "sérieux et ponctuel."
        ],
        "tense": "present",
        "keywords": [
          "motivé",
          "ponctuel"
        ]
      },
      {
        "id": "cv-livreur-10",
        "npc": "Disponible le soir et le week-end ?",
        "npcDarija": "Disponible f l3chiya w week-end?",
        "npcEn": "Available evenings and weekends?",
        "fr": "Oui, soir, week-end et horaires décalés.",
        "oral": "Oui, soir, week-end, horaires décalés, pas de souci.",
        "darija": "Iyeh, l3chiya, week-end w horaires décalés.",
        "en": "Yes, evenings, weekends and split shifts.",
        "frFacile": "Oui, je peux travailler le soir et le week-end.",
        "chunks": [
          "Oui,",
          "soir,",
          "week-end et horaires décalés."
        ],
        "tense": "present",
        "keywords": [
          "soir",
          "week-end"
        ]
      },
      {
        "id": "cv-livreur-11",
        "npc": "Premier jour : vérifiez ces commandes.",
        "npcDarija": "Nhar lawal: 2akked had commandes.",
        "npcEn": "First day: check these orders.",
        "fr": "D'accord, je vérifie tout avant de partir.",
        "oral": "D'accord, j'vérifie tout avant de partir.",
        "darija": "Wakha, ghadi n2akked koulchi 9bel ma nemchi.",
        "en": "Okay, I'll check everything before leaving.",
        "frFacile": "Oui, je regarde chaque commande d'abord.",
        "chunks": [
          "D'accord,",
          "je vérifie tout avant de partir."
        ],
        "tense": "present",
        "keywords": [
          "vérifie",
          "partir"
        ]
      },
      {
        "id": "cv-livreur-12",
        "npc": "Votre numéro ?",
        "npcDarija": "Numéro dyalek?",
        "npcEn": "Your number?",
        "fr": "Mon numéro est le {telephone}. Je peux commencer demain.",
        "oral": "Mon numéro, c'est le {telephone}. J'peux commencer demain.",
        "darija": "Numéro dyali howa {telephone}. Ne9der nbda ghadda.",
        "en": "My number is {telephone}. I can start tomorrow.",
        "frFacile": "Voici mon numéro : {telephone}. Demain, je suis là.",
        "chunks": [
          "Mon numéro est",
          "le {telephone}. Je",
          "peux commencer demain."
        ],
        "tense": "futurSimple",
        "keywords": [
          "numéro",
          "demain"
        ]
      }
    ]
  },
  {
    "id": "cv-plongeur",
    "titleFr": "Plongeur et aide cuisine : appel, entretien, premier jour",
    "titleDarija": "Plongeur w aide cuisine: appel, entretien, nhar lawal",
    "titleEn": "Dishwasher and kitchen help: call, interview, first day",
    "emoji": "🍽️",
    "situation": "entretien",
    "metier": "plongeur",
    "path": "restaurant",
    "level": "A2",
    "introDarija": "Appel, entretien w nhar lawal f la plonge. Ljawab 3la la machine b tari9a dkia w sari7a.",
    "introEn": "Call, interview and first day at the dish pit. The smart, honest machine answer.",
    "lines": [
      {
        "id": "cv-plongeur-01",
        "npc": "Bonjour, pour la plonge ?",
        "npcDarija": "Salam, 3la la plonge?",
        "npcEn": "Hello, about the dishwashing job?",
        "fr": "Bonjour, je suis {prenom}. Je cherche un poste de {metier}.",
        "oral": "Bonjour, moi c'est {prenom}, j'cherche un poste de {metier}.",
        "darija": "Salam, ana {prenom}. Kan9alleb 3la poste dyal {metier}.",
        "en": "Hello, I'm {prenom}. I'm looking for a {metier} job.",
        "frFacile": "Bonjour, mon nom est {prenom}. Je veux travailler comme {metier}.",
        "chunks": [
          "Bonjour,",
          "je suis {prenom}. Je cherche un poste de {metier}."
        ],
        "tense": "present",
        "keywords": [
          "cherche",
          "poste"
        ]
      },
      {
        "id": "cv-plongeur-02",
        "npc": "Vous avez de l'expérience ?",
        "npcDarija": "3endek expérience?",
        "npcEn": "Do you have experience?",
        "fr": "Oui, {experience} en plonge et aide cuisine, oui.",
        "oral": "Oui oui, {experience} en plonge, aide cuisine aussi.",
        "darija": "Iyeh, 3endi {experience} f la plonge w aide cuisine.",
        "en": "Yes, I have {experience} in dishwashing and kitchen help.",
        "frFacile": "Oui, je connais ce travail.",
        "chunks": [
          "Oui,",
          "{experience} en plonge et aide cuisine,",
          "oui."
        ],
        "tense": "present",
        "keywords": [
          "plonge",
          "cuisine"
        ]
      },
      {
        "id": "cv-plongeur-03",
        "npc": "C'était où ?",
        "npcDarija": "Fin kanet?",
        "npcEn": "Where was it?",
        "fr": "Au Maroc, dans un snack, services de cent couverts.",
        "oral": "Au Maroc, dans un snack, cent couverts par service.",
        "darija": "F lmaghrib, f snack, services dyal myat couverts.",
        "en": "In Morocco, in a snack bar, services of a hundred covers.",
        "frFacile": "Au Maroc, beaucoup de clients mangeaient là.",
        "chunks": [
          "Au Maroc,",
          "dans un snack,",
          "services de cent couverts."
        ],
        "tense": "imparfait",
        "keywords": [
          "Maroc",
          "couverts"
        ]
      },
      {
        "id": "cv-plongeur-04",
        "npc": "Vous faisiez quoi ?",
        "npcDarija": "Chno kent katdir?",
        "npcEn": "What did you do?",
        "fr": "Je lavais la vaisselle et les ustensiles.",
        "oral": "J'lavais la vaisselle et les ustensiles.",
        "darija": "Kent kanghsel lma3en w les ustensiles.",
        "en": "I washed the dishes and utensils.",
        "frFacile": "Je lavais les assiettes, les verres et les casseroles.",
        "chunks": [
          "Je lavais",
          "la vaisselle",
          "et les ustensiles."
        ],
        "tense": "imparfait",
        "keywords": [
          "lavais",
          "vaisselle"
        ]
      },
      {
        "id": "cv-plongeur-05",
        "npc": "Et en cuisine ?",
        "npcDarija": "W f cuisine?",
        "npcEn": "And in the kitchen?",
        "fr": "Je préparais les ingrédients, la mise en place.",
        "oral": "J'préparais les ingrédients, la mise en place.",
        "darija": "Kent kan7adder les ingrédients, la mise en place.",
        "en": "I prepared ingredients, the mise en place.",
        "frFacile": "Je coupais et je préparais avant le service.",
        "chunks": [
          "Je préparais les ingrédients,",
          "la mise en place."
        ],
        "tense": "imparfait",
        "keywords": [
          "préparais",
          "ingrédients"
        ]
      },
      {
        "id": "cv-plongeur-06",
        "npc": "La fermeture ?",
        "npcDarija": "La fermeture?",
        "npcEn": "Closing?",
        "fr": "Je dégraissais les plans de cuisson et les déchets.",
        "oral": "J'dégraissais les plans de cuisson, je sortais les déchets.",
        "darija": "Kent kanne99i plans de cuisson w kankharrej les déchets.",
        "en": "I degreased the cooking surfaces and took out the waste.",
        "frFacile": "Je nettoyais la cuisine et je jetais les déchets.",
        "chunks": [
          "Je dégraissais les",
          "plans de cuisson",
          "et les déchets."
        ],
        "tense": "imparfait",
        "keywords": [
          "dégraissais",
          "déchets"
        ]
      },
      {
        "id": "cv-plongeur-07",
        "npc": "Ici, il y a une grande machine.",
        "npcDarija": "Hna, kayna machine kbira.",
        "npcEn": "Here, there is a big machine.",
        "fr": "Au Maroc, je lavais souvent à la main.",
        "oral": "Au Maroc, j'lavais souvent à la main, oui.",
        "darija": "F lmaghrib, kent kanghsel bzaf b yeddi.",
        "en": "In Morocco, I often washed by hand.",
        "frFacile": "Au Maroc, pas de machine. Je lavais avec mes mains.",
        "chunks": [
          "Au Maroc,",
          "je lavais souvent à la main."
        ],
        "tense": "imparfait",
        "keywords": [
          "Maroc",
          "main"
        ]
      },
      {
        "id": "cv-plongeur-08",
        "npc": "Vous connaissez notre machine ?",
        "npcDarija": "Kat3raf la machine dyalna?",
        "npcEn": "Do you know our machine?",
        "fr": "Je ne connais pas encore votre machine.",
        "oral": "J'connais pas encore votre machine.",
        "darija": "Ba9i ma kan3rafch la machine dyalkom.",
        "en": "I don't know your machine yet.",
        "frFacile": "Votre machine est nouvelle pour moi.",
        "chunks": [
          "Je ne",
          "connais pas",
          "encore votre machine."
        ],
        "tense": "present",
        "keywords": [
          "connais",
          "machine"
        ]
      },
      {
        "id": "cv-plongeur-09",
        "npc": "C'est un problème ?",
        "npcDarija": "Hada mochkil?",
        "npcEn": "Is that a problem?",
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montrez-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "en": "Show me once, I learn fast.",
        "frFacile": "Expliquez-moi une fois. Après, je sais faire.",
        "chunks": [
          "Montrez-moi une fois,",
          "j'apprends vite."
        ],
        "tense": "imperatif",
        "keywords": [
          "Montrez-moi",
          "vite"
        ]
      },
      {
        "id": "cv-plongeur-10",
        "npc": "Pourquoi vous ?",
        "npcDarija": "3lach nta?",
        "npcEn": "Why you?",
        "fr": "Je suis motivé, sérieux et ponctuel.",
        "oral": "J'suis motivé, sérieux, toujours à l'heure.",
        "darija": "Ana motivé, sérieux w dima f lwa9t.",
        "en": "I am motivated, serious and punctual.",
        "frFacile": "Je veux ce travail. Je suis sérieux. Je suis à l'heure.",
        "chunks": [
          "Je suis motivé,",
          "sérieux et ponctuel."
        ],
        "tense": "present",
        "keywords": [
          "motivé",
          "ponctuel"
        ]
      },
      {
        "id": "cv-plongeur-11",
        "npc": "Le rythme est rapide ici.",
        "npcDarija": "Rythme sri3 hna.",
        "npcEn": "The pace is fast here.",
        "fr": "Je reste calme et je travaille vite.",
        "oral": "J'reste calme et j'travaille vite.",
        "darija": "Kanb9a hani w kankhdem b zerba.",
        "en": "I stay calm and I work fast.",
        "frFacile": "Pas de stress. Je travaille vite et bien.",
        "chunks": [
          "Je reste",
          "calme et",
          "je travaille vite."
        ],
        "tense": "present",
        "keywords": [
          "calme",
          "vite"
        ]
      },
      {
        "id": "cv-plongeur-12",
        "npc": "Vous commencez demain ?",
        "npcDarija": "Ghadi tbda ghadda?",
        "npcEn": "Do you start tomorrow?",
        "fr": "Oui, je peux commencer demain. Voici mon numéro : {telephone}.",
        "oral": "Oui, j'peux commencer demain. Mon numéro, c'est le {telephone}.",
        "darija": "Iyeh, ne9der nbda ghadda. Hada numéro dyali: {telephone}.",
        "en": "Yes, I can start tomorrow. Here is my number: {telephone}.",
        "frFacile": "Oui, demain je suis là. Mon numéro : {telephone}.",
        "chunks": [
          "Oui,",
          "je peux commencer demain. Voici mon numéro : {telephone}."
        ],
        "tense": "futurSimple",
        "keywords": [
          "demain",
          "numéro"
        ]
      }
    ]
  },
  {
    "id": "cv-hotel-nuit",
    "titleFr": "Équipier de nuit et lingerie : appel, entretien, premier jour",
    "titleDarija": "Équipier de nuit w lingerie: appel, entretien, nhar lawal",
    "titleEn": "Night staff and laundry: call, interview, first day",
    "emoji": "🌙",
    "situation": "entretien",
    "metier": "équipier de nuit",
    "path": "hotel",
    "level": "A2",
    "introDarija": "Appel, entretien w nhar lawal f hôtel, lil w lingerie. Joumal 9sar.",
    "introEn": "Call, interview and first day in a hotel, night and laundry. Short lines.",
    "lines": [
      {
        "id": "cv-hotel-nuit-01",
        "npc": "Bonjour, pour le poste de nuit ?",
        "npcDarija": "Salam, 3la poste dyal lil?",
        "npcEn": "Hello, about the night job?",
        "fr": "Bonjour, je suis {prenom}. Je cherche un poste d'{metier}.",
        "oral": "Bonjour, moi c'est {prenom}, j'cherche un poste d'{metier}.",
        "darija": "Salam, ana {prenom}. Kan9alleb 3la poste dyal {metier}.",
        "en": "Hello, I'm {prenom}. I'm looking for a {metier} job.",
        "frFacile": "Bonjour, mon nom est {prenom}. Je veux travailler la nuit.",
        "chunks": [
          "Bonjour,",
          "je suis {prenom}. Je cherche un poste d'{metier}."
        ],
        "tense": "present",
        "keywords": [
          "cherche",
          "poste"
        ]
      },
      {
        "id": "cv-hotel-nuit-02",
        "npc": "La nuit, ça vous va ?",
        "npcDarija": "Lil, mzyan lik?",
        "npcEn": "Nights, is that okay for you?",
        "fr": "Oui, la nuit et les horaires décalés me conviennent.",
        "oral": "Oui, la nuit, les horaires décalés, ça me va.",
        "darija": "Iyeh, lil w horaires décalés mzyanin liya.",
        "en": "Yes, nights and split shifts suit me.",
        "frFacile": "Oui, je peux travailler la nuit.",
        "chunks": [
          "Oui,",
          "la nuit et les horaires décalés me conviennent."
        ],
        "tense": "present",
        "keywords": [
          "nuit",
          "horaires"
        ]
      },
      {
        "id": "cv-hotel-nuit-03",
        "npc": "Votre expérience ?",
        "npcDarija": "Chno expérience dyalek?",
        "npcEn": "Your experience?",
        "fr": "J'ai {experience} en hôtel, nuit et lingerie.",
        "oral": "J'ai {experience} en hôtel, nuit et lingerie, oui.",
        "darija": "3endi {experience} f hôtel, lil w lingerie.",
        "en": "I have {experience} in a hotel, nights and laundry.",
        "frFacile": "Je connais le travail d'hôtel, la nuit et le linge.",
        "chunks": [
          "J'ai {experience} en hôtel,",
          "nuit et lingerie."
        ],
        "tense": "present",
        "keywords": [
          "nuit",
          "hôtel"
        ]
      },
      {
        "id": "cv-hotel-nuit-04",
        "npc": "La nuit, vous faisiez quoi ?",
        "npcDarija": "F lil, chno kent katdir?",
        "npcEn": "At night, what did you do?",
        "fr": "Je répondais aux demandes des clients.",
        "oral": "J'répondais aux demandes des clients.",
        "darija": "Kent kanjawb 3la demandes dyal clients.",
        "en": "I answered customer requests.",
        "frFacile": "Les clients demandaient, et moi je répondais.",
        "chunks": [
          "Je répondais",
          "aux demandes",
          "des clients."
        ],
        "tense": "imparfait",
        "keywords": [
          "répondais",
          "demandes"
        ]
      },
      {
        "id": "cv-hotel-nuit-05",
        "npc": "Et le service en chambre ?",
        "npcDarija": "W service en chambre?",
        "npcEn": "And room service?",
        "fr": "Je faisais le réassort du service en chambre.",
        "oral": "J'faisais le réassort du service en chambre.",
        "darija": "Kent kandir réassort dyal service en chambre.",
        "en": "I restocked room service supplies.",
        "frFacile": "Je remettais les produits dans les chambres.",
        "chunks": [
          "Je faisais",
          "le réassort",
          "du service en chambre."
        ],
        "tense": "imparfait",
        "keywords": [
          "réassort",
          "chambre"
        ]
      },
      {
        "id": "cv-hotel-nuit-06",
        "npc": "La lingerie ?",
        "npcDarija": "La lingerie?",
        "npcEn": "Laundry?",
        "fr": "Je lavais, séchais, pliais et comptais le linge.",
        "oral": "J'lavais, j'séchais, j'pliais, j'comptais le linge.",
        "darija": "Kent kanghsel, kannechef, kantwi w kan7seb linge.",
        "en": "I washed, dried, folded and counted the linen.",
        "frFacile": "Le linge propre, je le pliais et je le comptais.",
        "chunks": [
          "Je lavais,",
          "séchais,",
          "pliais et comptais le linge."
        ],
        "tense": "imparfait",
        "keywords": [
          "pliais",
          "linge"
        ]
      },
      {
        "id": "cv-hotel-nuit-07",
        "npc": "Les réserves des étages ?",
        "npcDarija": "Les réserves dyal étages?",
        "npcEn": "Floor stockrooms?",
        "fr": "Je remplissais les réserves de chaque étage.",
        "oral": "J'remplissais les réserves de chaque étage.",
        "darija": "Kent kan3ammer les réserves dyal koul étage.",
        "en": "I filled the stockrooms on each floor.",
        "frFacile": "Dans chaque étage, je mettais le linge propre.",
        "chunks": [
          "Je remplissais",
          "les réserves",
          "de chaque étage."
        ],
        "tense": "imparfait",
        "keywords": [
          "remplissais",
          "réserves"
        ]
      },
      {
        "id": "cv-hotel-nuit-08",
        "npc": "Nos machines sont professionnelles.",
        "npcDarija": "Les machines dyalna professionnelles.",
        "npcEn": "Our machines are professional.",
        "fr": "Je ne connais pas encore vos machines.",
        "oral": "J'connais pas encore vos machines.",
        "darija": "Ba9i ma kan3rafch les machines dyalkom.",
        "en": "I don't know your machines yet.",
        "frFacile": "Vos machines sont nouvelles pour moi.",
        "chunks": [
          "Je ne",
          "connais pas",
          "encore vos machines."
        ],
        "tense": "present",
        "keywords": [
          "connais",
          "machines"
        ]
      },
      {
        "id": "cv-hotel-nuit-09",
        "npc": "Vous allez apprendre ?",
        "npcDarija": "Ghadi tt3allem?",
        "npcEn": "Will you learn?",
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montrez-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "en": "Show me once, I learn fast.",
        "frFacile": "Expliquez-moi une fois. Après, je sais faire.",
        "chunks": [
          "Montrez-moi une fois,",
          "j'apprends vite."
        ],
        "tense": "imperatif",
        "keywords": [
          "Montrez-moi",
          "vite"
        ]
      },
      {
        "id": "cv-hotel-nuit-10",
        "npc": "Pourquoi vous ?",
        "npcDarija": "3lach nta?",
        "npcEn": "Why you?",
        "fr": "Je suis motivé, sérieux et ponctuel.",
        "oral": "J'suis motivé, sérieux, toujours à l'heure.",
        "darija": "Ana motivé, sérieux w dima f lwa9t.",
        "en": "I am motivated, serious and punctual.",
        "frFacile": "Je veux ce travail. Je suis sérieux. Je suis à l'heure.",
        "chunks": [
          "Je suis motivé,",
          "sérieux et ponctuel."
        ],
        "tense": "present",
        "keywords": [
          "motivé",
          "ponctuel"
        ]
      },
      {
        "id": "cv-hotel-nuit-11",
        "npc": "Disponible ce week-end ?",
        "npcDarija": "Disponible had week-end?",
        "npcEn": "Available this weekend?",
        "fr": "Oui, semaine, week-end et nuit.",
        "oral": "Oui, semaine, week-end, nuit, pas de souci.",
        "darija": "Iyeh, semaine, week-end w lil.",
        "en": "Yes, weekdays, weekends and nights.",
        "frFacile": "Oui, je suis libre ce week-end.",
        "chunks": [
          "Oui,",
          "semaine,",
          "week-end et nuit."
        ],
        "tense": "present",
        "keywords": [
          "semaine",
          "week-end"
        ]
      },
      {
        "id": "cv-hotel-nuit-12",
        "npc": "On vous rappelle demain.",
        "npcDarija": "Ghadi n3ayto lik ghadda.",
        "npcEn": "We'll call you back tomorrow.",
        "fr": "Merci beaucoup. Mon numéro est le {telephone}.",
        "oral": "Merci ! Mon numéro, c'est le {telephone}.",
        "darija": "Choukran bzaf. Numéro dyali howa {telephone}.",
        "en": "Thank you very much. My number is {telephone}.",
        "frFacile": "Merci. Voici mon numéro : {telephone}.",
        "chunks": [
          "Merci beaucoup.",
          "Mon numéro",
          "est le {telephone}."
        ],
        "tense": "present",
        "keywords": [
          "Merci",
          "numéro"
        ]
      }
    ]
  },
  {
    "id": "cv-etudiant-polyvalent",
    "titleFr": "Étudiant polyvalent : appel, entretien, premier jour",
    "titleDarija": "Étudiant polyvalent: appel, entretien, nhar lawal",
    "titleEn": "Versatile student: call, interview, first day",
    "emoji": "🎓",
    "situation": "entretien",
    "metier": "étudiant polyvalent",
    "path": "etudiant",
    "level": "A2",
    "introDarija": "Étudiant informatique, khedma temps partiel polyvalent. Joumal 9sar w wadhin.",
    "introEn": "IT student, versatile part-time work. Short, clear lines.",
    "lines": [
      {
        "id": "cv-etudiant-polyvalent-01",
        "npc": "Bonjour, vous êtes étudiant ?",
        "npcDarija": "Salam, nta étudiant?",
        "npcEn": "Hello, are you a student?",
        "fr": "Bonjour, je suis {prenom}, de {ville}. Étudiant en informatique.",
        "oral": "Bonjour, moi c'est {prenom}, j'suis étudiant en informatique.",
        "darija": "Salam, ana {prenom}. Ana étudiant f informatique.",
        "en": "Hello, I'm {prenom}. I am an IT student.",
        "frFacile": "Bonjour, mon nom est {prenom}. J'étudie l'informatique.",
        "chunks": [
          "Bonjour,",
          "je suis {prenom},",
          "de {ville}. Étudiant en informatique."
        ],
        "tense": "present",
        "keywords": [
          "étudiant",
          "informatique"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-02",
        "npc": "Vous cherchez quoi ?",
        "npcDarija": "Chno kat9alleb?",
        "npcEn": "What are you looking for?",
        "fr": "Je cherche un poste de {metier}, temps partiel.",
        "oral": "J'cherche un poste de {metier}, en temps partiel.",
        "darija": "Kan9alleb 3la temps partiel polyvalent, ytnasab m3a 9rayti.",
        "en": "I'm looking for versatile part-time work, compatible with my studies.",
        "frFacile": "Je veux travailler un peu et étudier aussi.",
        "chunks": [
          "Je cherche un poste de {metier},",
          "temps partiel."
        ],
        "tense": "present",
        "keywords": [
          "temps",
          "partiel"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-03",
        "npc": "Disponible quand ?",
        "npcDarija": "Imta disponible?",
        "npcEn": "Available when?",
        "fr": "Semaine, week-end, soir et nuit.",
        "oral": "Semaine, week-end, soir, nuit, pas de souci.",
        "darija": "Semaine, week-end, l3chiya w lil.",
        "en": "Weekdays, weekends, evenings and nights.",
        "frFacile": "Je suis libre beaucoup de jours.",
        "chunks": [
          "Semaine,",
          "week-end,",
          "soir et nuit."
        ],
        "tense": "present",
        "keywords": [
          "Semaine",
          "week-end"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-04",
        "npc": "Votre expérience ?",
        "npcDarija": "Chno expérience dyalek?",
        "npcEn": "Your experience?",
        "fr": "J'ai travaillé en pâtisserie, livraison et plonge.",
        "oral": "J'ai travaillé en pâtisserie, livraison, plonge.",
        "darija": "Khdemt f pâtisserie, livraison w la plonge.",
        "en": "I worked in a pastry shop, delivery and dishwashing.",
        "frFacile": "Avant, j'ai fait plusieurs travaux.",
        "chunks": [
          "J'ai travaillé en pâtisserie,",
          "livraison et plonge."
        ],
        "tense": "passeCompose",
        "keywords": [
          "travaillé",
          "plonge"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-05",
        "npc": "Et l'hôtel ?",
        "npcDarija": "W l'hôtel?",
        "npcEn": "And the hotel?",
        "fr": "J'ai aussi fait la nuit et la lingerie en hôtel.",
        "oral": "J'ai aussi fait la nuit, la lingerie, en hôtel.",
        "darija": "Dert tani lil w lingerie f hôtel.",
        "en": "I also did nights and laundry in a hotel.",
        "frFacile": "En hôtel aussi, la nuit et le linge.",
        "chunks": [
          "J'ai aussi fait",
          "la nuit et",
          "la lingerie en hôtel."
        ],
        "tense": "passeCompose",
        "keywords": [
          "nuit",
          "lingerie"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-06",
        "npc": "Vous savez tout faire ?",
        "npcDarija": "Kat3raf dir koulchi?",
        "npcEn": "Can you do everything?",
        "fr": "Je passe d'une tâche à l'autre facilement.",
        "oral": "J'passe d'une tâche à l'autre facilement.",
        "darija": "Kandouz mn tâche l tâche b souhoula.",
        "en": "I move from one task to another easily.",
        "frFacile": "Un travail, puis un autre, pas de problème.",
        "chunks": [
          "Je passe",
          "d'une tâche",
          "à l'autre facilement."
        ],
        "tense": "present",
        "keywords": [
          "tâche",
          "facilement"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-07",
        "npc": "Vous suivez les consignes ?",
        "npcDarija": "Katba3 les consignes?",
        "npcEn": "Do you follow instructions?",
        "fr": "Je ne connais pas encore tout, je suis les consignes.",
        "oral": "J'connais pas encore tout, j'suis les consignes.",
        "darija": "Iyeh, kansma3 w kantba3 les consignes.",
        "en": "Yes, I listen and follow instructions.",
        "frFacile": "On m'explique, et je fais comme ça.",
        "chunks": [
          "Je ne connais pas encore tout,",
          "je suis les consignes."
        ],
        "tense": "present",
        "keywords": [
          "encore",
          "consignes"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-08",
        "npc": "Le rythme rapide ?",
        "npcDarija": "Rythme sri3?",
        "npcEn": "Fast pace?",
        "fr": "Montrez-moi une fois, j'apprends vite, je reste calme.",
        "oral": "Montre-moi une fois, j'apprends vite, j'reste calme.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba, kanb9a hani.",
        "en": "Show me once, I learn fast, I stay calm.",
        "frFacile": "Expliquez-moi une fois. Après, je sais faire, sans stress.",
        "chunks": [
          "Montrez-moi une fois,",
          "j'apprends vite,",
          "je reste calme."
        ],
        "tense": "imperatif",
        "keywords": [
          "vite",
          "calme"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-09",
        "npc": "En équipe ?",
        "npcDarija": "F équipe?",
        "npcEn": "In a team?",
        "fr": "J'aime travailler en équipe et aider.",
        "oral": "J'aime travailler en équipe, aider les autres.",
        "darija": "Kanbghi nkhdem f équipe w n3awen.",
        "en": "I like working in a team and helping.",
        "frFacile": "Avec les collègues, c'est mieux.",
        "chunks": [
          "J'aime travailler",
          "en équipe",
          "et aider."
        ],
        "tense": "present",
        "keywords": [
          "équipe",
          "aider"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-10",
        "npc": "Pourquoi vous ?",
        "npcDarija": "3lach nta?",
        "npcEn": "Why you?",
        "fr": "Je suis motivé, sérieux et ponctuel.",
        "oral": "J'suis motivé, sérieux, toujours à l'heure.",
        "darija": "Ana motivé, sérieux w dima f lwa9t.",
        "en": "I am motivated, serious and punctual.",
        "frFacile": "Je veux ce travail. Je suis sérieux. Je suis à l'heure.",
        "chunks": [
          "Je suis motivé,",
          "sérieux et ponctuel."
        ],
        "tense": "present",
        "keywords": [
          "motivé",
          "ponctuel"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-11",
        "npc": "Vous commencez quand ?",
        "npcDarija": "Imta ghadi tbda?",
        "npcEn": "When do you start?",
        "fr": "Je suis disponible immédiatement. Je peux commencer demain.",
        "oral": "J'suis dispo tout de suite. J'peux commencer demain.",
        "darija": "Ana disponible daba. Ne9der nbda ghadda.",
        "en": "I am available immediately. I can start tomorrow.",
        "frFacile": "Maintenant ou demain, comme vous voulez.",
        "chunks": [
          "Je suis",
          "disponible immédiatement.",
          "Je peux commencer demain."
        ],
        "tense": "futurSimple",
        "keywords": [
          "disponible",
          "demain"
        ]
      },
      {
        "id": "cv-etudiant-polyvalent-12",
        "npc": "Votre numéro ?",
        "npcDarija": "Numéro dyalek?",
        "npcEn": "Your number?",
        "fr": "Mon numéro est le {telephone}. Merci beaucoup.",
        "oral": "Mon numéro, c'est le {telephone}. Merci !",
        "darija": "Numéro dyali howa {telephone}. Choukran bzaf.",
        "en": "My number is {telephone}. Thank you very much.",
        "frFacile": "Voici mon numéro : {telephone}.",
        "chunks": [
          "Mon numéro",
          "est le",
          "{telephone}. Merci beaucoup."
        ],
        "tense": "present",
        "keywords": [
          "numéro",
          "Merci"
        ]
      }
    ]
  },
  {
    "id": "cv-experience-30s",
    "titleFr": "Parler de mon expérience en 30 secondes",
    "titleDarija": "Nehder 3la expérience dyali f 30 secondes",
    "titleEn": "Talk about my experience in 30 seconds",
    "emoji": "⏱️",
    "situation": "entretien",
    "metier": "polyvalent",
    "path": "emploi",
    "level": "A2",
    "introDarija": "Présentation 9sira dyal CV dyalek: 30 secondes, joumal sahlin. Hfedha b tartib.",
    "introEn": "Short CV presentation: 30 seconds, easy lines. Memorise in order.",
    "lines": [
      {
        "id": "cv-experience-30s-01",
        "npc": "Présentez-vous, s'il vous plaît.",
        "npcDarija": "Qaddem rassek, 3afak.",
        "npcEn": "Introduce yourself, please.",
        "fr": "Bonjour, je m'appelle {prenom}. J'habite à {ville}.",
        "oral": "Bonjour, moi c'est {prenom}, j'habite à {ville}.",
        "darija": "Salam, smiti {prenom}. Saken f {ville}.",
        "en": "Hello, my name is {prenom}. I live in {ville}.",
        "frFacile": "Bonjour, mon nom est {prenom}. Ma ville : {ville}.",
        "chunks": [
          "Bonjour,",
          "je m'appelle {prenom}. J'habite à {ville}."
        ],
        "tense": "present",
        "keywords": [
          "Bonjour"
        ]
      },
      {
        "id": "cv-experience-30s-02",
        "npc": "Vous venez d'où ?",
        "npcDarija": "Mn fin jiti?",
        "npcEn": "Where do you come from?",
        "fr": "Je viens du Maroc. Je cherche un travail ici.",
        "oral": "Je viens du Maroc, j'cherche un travail ici.",
        "darija": "Jit mn lmaghrib. Kan9alleb 3la khedma hna.",
        "en": "I come from Morocco. I'm looking for work here.",
        "frFacile": "Mon pays, c'est le Maroc. Ici, je veux travailler.",
        "chunks": [
          "Je viens du",
          "Maroc. Je cherche",
          "un travail ici."
        ],
        "tense": "present",
        "keywords": [
          "Maroc",
          "travail"
        ]
      },
      {
        "id": "cv-experience-30s-03",
        "npc": "Votre expérience ?",
        "npcDarija": "Chno expérience dyalek?",
        "npcEn": "Your experience?",
        "fr": "J'ai {experience} dans plusieurs métiers.",
        "oral": "J'ai {experience}, dans plusieurs métiers, oui.",
        "darija": "3endi {experience} f bzaf dyal métiers.",
        "en": "I have {experience} in several jobs.",
        "frFacile": "Avant, j'ai fait beaucoup de travaux.",
        "chunks": [
          "J'ai {experience}",
          "dans plusieurs métiers."
        ],
        "tense": "present",
        "keywords": [
          "plusieurs",
          "métiers"
        ]
      },
      {
        "id": "cv-experience-30s-04",
        "npc": "Par exemple ?",
        "npcDarija": "Bhal ach?",
        "npcEn": "For example?",
        "fr": "Vendeur en pâtisserie et livreur coursier.",
        "oral": "Vendeur en pâtisserie, livreur coursier.",
        "darija": "Vendeur f pâtisserie w livreur coursier.",
        "en": "Pastry seller and delivery courier.",
        "frFacile": "Je vendais des gâteaux. Je livrais des commandes.",
        "chunks": [
          "Vendeur en",
          "pâtisserie et",
          "livreur coursier."
        ],
        "tense": "imparfait",
        "keywords": [
          "Vendeur",
          "livreur"
        ]
      },
      {
        "id": "cv-experience-30s-05",
        "npc": "Autre chose ?",
        "npcDarija": "Chi haja khra?",
        "npcEn": "Anything else?",
        "fr": "Plongeur, aide cuisine, et nuit en hôtel.",
        "oral": "Plongeur, aide cuisine, nuit en hôtel aussi.",
        "darija": "Plongeur, aide cuisine, w lil f hôtel.",
        "en": "Dishwasher, kitchen help, and hotel nights.",
        "frFacile": "La vaisselle, la cuisine, et l'hôtel la nuit.",
        "chunks": [
          "Plongeur,",
          "aide cuisine,",
          "et nuit en hôtel."
        ],
        "tense": "present",
        "keywords": [
          "nuit",
          "hôtel"
        ]
      },
      {
        "id": "cv-experience-30s-06",
        "npc": "Et maintenant ?",
        "npcDarija": "W daba?",
        "npcEn": "And now?",
        "fr": "Je suis étudiant en informatique.",
        "oral": "J'suis étudiant en informatique.",
        "darija": "Ana étudiant f informatique.",
        "en": "I am an IT student.",
        "frFacile": "J'étudie l'informatique.",
        "chunks": [
          "Je suis",
          "étudiant en informatique."
        ],
        "tense": "present",
        "keywords": [
          "étudiant",
          "informatique"
        ]
      },
      {
        "id": "cv-experience-30s-07",
        "npc": "Vous cherchez quoi ?",
        "npcDarija": "Chno kat9alleb?",
        "npcEn": "What are you looking for?",
        "fr": "Un temps partiel polyvalent, compatible avec mes études.",
        "oral": "Un temps partiel polyvalent, compatible avec mes études, oui.",
        "darija": "Temps partiel polyvalent, ytnasab m3a 9rayti.",
        "en": "Versatile part-time work, compatible with my studies.",
        "frFacile": "Travailler un peu, étudier aussi.",
        "chunks": [
          "Un temps partiel polyvalent,",
          "compatible avec mes études."
        ],
        "tense": "present",
        "keywords": [
          "temps",
          "partiel"
        ]
      },
      {
        "id": "cv-experience-30s-08",
        "npc": "Disponible ?",
        "npcDarija": "Disponible?",
        "npcEn": "Available?",
        "fr": "Disponible immédiatement, semaine, week-end, soir, nuit.",
        "oral": "Dispo tout de suite : semaine, week-end, soir, nuit.",
        "darija": "Disponible daba, semaine, week-end, l3chiya, lil.",
        "en": "Available immediately, weekdays, weekends, evenings, nights.",
        "frFacile": "Je peux commencer maintenant, tous les jours.",
        "chunks": [
          "Disponible immédiatement,, semaine,",
          "week-end,, soir,, nuit."
        ],
        "tense": "present",
        "keywords": [
          "Disponible",
          "immédiatement"
        ]
      },
      {
        "id": "cv-experience-30s-09",
        "npc": "Vos qualités ?",
        "npcDarija": "Chno qualités dyalek?",
        "npcEn": "Your qualities?",
        "fr": "Motivé, sérieux, ponctuel, calme en équipe.",
        "oral": "Motivé, sérieux, ponctuel, calme en équipe, oui.",
        "darija": "Motivé, sérieux, ponctuel, hani f équipe.",
        "en": "Motivated, serious, punctual, calm in a team.",
        "frFacile": "Je veux travailler. Je suis à l'heure et calme.",
        "chunks": [
          "Motivé,",
          "sérieux,",
          "ponctuel,",
          "calme en équipe."
        ],
        "tense": "present",
        "keywords": [
          "Motivé",
          "ponctuel"
        ]
      },
      {
        "id": "cv-experience-30s-10",
        "npc": "Et les machines nouvelles ?",
        "npcDarija": "W les machines jdad?",
        "npcEn": "And new machines?",
        "fr": "Je veux apprendre. Montrez-moi une fois, j'apprends vite.",
        "oral": "Je veux apprendre. Montrez-moi une fois, j'apprends vite, oui.",
        "darija": "Bghit nt3allem. Warrini marra wa7da, ghadi nt3allem b zerba.",
        "en": "I want to learn. Show me once, I learn fast.",
        "frFacile": "Expliquez-moi une fois. Après, je sais faire.",
        "chunks": [
          "Je veux apprendre. Montrez-moi une fois,",
          "j'apprends vite."
        ],
        "tense": "imperatif",
        "keywords": [
          "apprendre",
          "Montrez-moi"
        ]
      },
      {
        "id": "cv-experience-30s-11",
        "npc": "Vous commencez quand ?",
        "npcDarija": "Imta ghadi tbda?",
        "npcEn": "When do you start?",
        "fr": "Je peux commencer demain, sans problème.",
        "oral": "J'peux commencer demain, pas de souci.",
        "darija": "Ne9der nbda ghadda, bla mochkil.",
        "en": "I can start tomorrow, no problem.",
        "frFacile": "Demain, je suis là.",
        "chunks": [
          "Je peux commencer demain,",
          "sans problème."
        ],
        "tense": "futurSimple",
        "keywords": [
          "commencer",
          "demain"
        ]
      },
      {
        "id": "cv-experience-30s-12",
        "npc": "Votre numéro ?",
        "npcDarija": "Numéro dyalek?",
        "npcEn": "Your number?",
        "fr": "Mon numéro est le {telephone}. Merci beaucoup.",
        "oral": "Mon numéro, c'est le {telephone}. Merci !",
        "darija": "Numéro dyali howa {telephone}. Choukran bzaf.",
        "en": "My number is {telephone}. Thank you very much.",
        "frFacile": "Voici mon numéro : {telephone}.",
        "chunks": [
          "Mon numéro",
          "est le",
          "{telephone}. Merci beaucoup."
        ],
        "tense": "present",
        "keywords": [
          "numéro",
          "Merci"
        ]
      }
    ]
  }
];
