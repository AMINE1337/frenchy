/**
 * CV-based story chapters (fictionalised): one extra chapter per role —
 * pâtisserie comptoir, livreur coursier, plongeur/machine, hôtel
 * nuit/lingerie, étudiant polyvalent. Appended to their seasons in
 * seasons.ts, so Scroll story reading includes them automatically.
 * Adam is fictional; no real names, employers or contacts.
 */
import type { Chapter } from "./seasons-types";

export const cvChapters: Chapter[] = [
  {
    "id": "retail-patisserie-comptoir",
    "seasonId": "saison-retail",
    "n": 7,
    "titleFr": "Pâtisserie : le comptoir et la caisse",
    "titleDarija": "Pâtisserie: comptoir w la caisse",
    "titleEn": "Pastry shop: counter and till",
    "emoji": "🥐",
    "scene": {
      "darija": "Adam f pâtisserie: comptoir, vitrine, caisse jdida.",
      "english": "Adam in a pastry shop: counter, display, new till.",
      "francais": "Adam dans une pâtisserie : comptoir, vitrine, nouvelle caisse."
    },
    "paragraphs": [
      "Lundi matin, Adam commence dans une pâtisserie. Avant, au Maroc, il vendait au comptoir et il connaissait tous les clients. Ici, la vitrine est grande, les gâteaux sont beaux, mais la caisse est nouvelle pour lui.",
      "La patronne, Madame Fabre, montre la vitrine. Adam range les croissants, il vérifie la fraîcheur des produits et il sourit. Un client entre : Adam accueille le client et conseille un gâteau au chocolat.",
      "À midi, Adam a fait une petite erreur à la caisse. Il ne panique pas : il appelle Madame Fabre et il explique calmement. Elle corrige, puis elle lui montre le bouton une deuxième fois, lentement.",
      "Le soir, Madame Fabre est contente. Demain, Adam ouvrira la boutique avec elle et il fera la caisse tout seul. Il est fatigué, mais fier : la nouvelle caisse ne lui fait plus peur. Hier, Adam a appris vite et il a dit calmement : montrez-moi une fois, j'apprends vite, je veux apprendre et bien travailler en équipe, comme quand il travaillait le soir."
    ],
    "dialogue": [
      {
        "speaker": "Madame Fabre",
        "formal": "Bonjour Adam, vous rangez la vitrine, s'il vous plaît ?",
        "oral": "Bonjour Adam, vous rangez la vitrine, s'il vous plaît ? Merci.",
        "darija": "Salam Adam, rattab la vitrine, 3afak?",
        "english": "Hello Adam, arrange the display, please?",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Oui madame, je range la vitrine maintenant.",
        "oral": "Oui madame, j'range la vitrine tout de suite.",
        "darija": "Iyeh madame, ghadi nrattab la vitrine daba.",
        "english": "Yes, I'll arrange the display now.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Client",
        "formal": "Bonjour, je voudrais un gâteau frais.",
        "oral": "Bonjour, je voudrais un gâteau frais, s'il vous plaît.",
        "darija": "Salam, bghit gâteau frais.",
        "english": "Hello, I'd like a fresh cake.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Bien sûr, celui-ci est frais de ce matin.",
        "oral": "Bien sûr, celui-là, il est frais de ce matin.",
        "darija": "B ttab3, hada frais dyal had sbah.",
        "english": "Of course, this one is fresh from this morning.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Madame, je ne connais pas encore cette caisse.",
        "oral": "Madame, j'connais pas encore cette caisse.",
        "darija": "Madame, ba9i ma kan3rafch had la caisse.",
        "english": "I don't know this till yet.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Madame Fabre",
        "formal": "Montrez-moi, on regarde ensemble.",
        "oral": "Montrez-moi, on regarde ensemble, pas de souci.",
        "darija": "Warrini, ghadi nchoufou bjouj.",
        "english": "Show me, we'll look together.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      }
    ],
    "decisions": [
      {
        "promptFr": "La machine / l'outil est nouveau. Que dit Adam ?",
        "prompt": {
          "darija": "L'outil jdid. Chno ygoul Adam?",
          "english": "The tool is new. What does Adam say?",
          "francais": "L'outil est nouveau. Que dit Adam ?"
        },
        "options": [
          {
            "text": "Je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
            "outcome": {
              "darija": "Sari7 w motivé: chef kay3awno.",
              "english": "Honest and motivated: the boss helps him.",
              "francais": "Honnête et motivé : le chef l'aide."
            },
            "good": true
          },
          {
            "text": "Oui oui, je connais tout.",
            "outcome": {
              "darija": "Ghadi yghlat w ykhaff ygoul.",
              "english": "He will make mistakes and be afraid to say.",
              "francais": "Il va se tromper et avoir peur de le dire."
            }
          }
        ]
      },
      {
        "promptFr": "Le rythme devient rapide. Que fait Adam ?",
        "prompt": {
          "darija": "Rythme wlla sri3. Chno ydir Adam?",
          "english": "The pace gets fast. What does Adam do?",
          "francais": "Le rythme devient rapide. Que fait Adam ?"
        },
        "options": [
          {
            "text": "Il reste calme et il suit les consignes.",
            "outcome": {
              "darija": "Khedma mzyana, bla stress.",
              "english": "Good work, no stress.",
              "francais": "Bon travail, sans stress."
            },
            "good": true
          },
          {
            "text": "Il panique et il part.",
            "outcome": {
              "darija": "Chef ma ghadi y3awed y3ayyet lih.",
              "english": "The boss won't call him again.",
              "francais": "Le chef ne le rappellera pas."
            }
          }
        ]
      }
    ],
    "roleplay": {
      "npc": "Madame Fabre",
      "npcLine": "Vous connaissez notre caisse ?",
      "prompt": {
        "darija": "Jawb b saraha: ba9i ma kat3rafhach, warrini marra, ghadi tt3allem b zerba.",
        "english": "Answer honestly: not yet, show me once, I learn fast.",
        "francais": "Réponds honnêtement : pas encore, montrez-moi une fois, j'apprends vite."
      },
      "keywordGroups": [
        [
          "connais",
          "pas encore"
        ],
        [
          "montrez"
        ],
        [
          "apprends",
          "vite"
        ]
      ],
      "tenseMarkers": [],
      "polite": "either",
      "modelFormal": "Je ne connais pas encore votre caisse. Montrez-moi une fois, j'apprends vite.",
      "modelOral": "J'connais pas encore votre caisse. Montrez-moi une fois, j'apprends vite.",
      "correction": {
        "darija": "Joumal 9sar w sari7in: chno kent katdir, chno ba9i ma kat3rafch, warrini marra.",
        "english": "Short honest lines: what you did, what you don't know yet, show me once.",
        "francais": "Phrases courtes et honnêtes : ce que tu faisais, ce que tu ne connais pas encore, montrez-moi une fois."
      }
    },
    "questions": [
      {
        "q": "Adam a de l'expérience ?",
        "options": [
          "Oui, dans plusieurs métiers",
          "Non, jamais travaillé",
          "Seulement à l'école"
        ],
        "answer": 0,
        "whyDarija": "Adam 3endo expérience f bzaf dyal métiers.",
        "whyEn": "Adam has experience in several jobs."
      },
      {
        "q": "Que dit Adam devant un outil nouveau ?",
        "options": [
          "Je connais tout",
          "Montrez-moi une fois, j'apprends vite",
          "Je pars"
        ],
        "answer": 1,
        "whyDarija": "Kaygoul sara7a w kaytleb ywarrriwh marra.",
        "whyEn": "He is honest and asks to be shown once."
      },
      {
        "q": "Adam est disponible quand ?",
        "options": [
          "Dans un mois",
          "Jamais le week-end",
          "Immédiatement, semaine et week-end"
        ],
        "answer": 2,
        "whyDarija": "Disponible daba, semaine w week-end.",
        "whyEn": "Available now, weekdays and weekends."
      },
      {
        "q": "Ses qualités ?",
        "options": [
          "Motivé, sérieux, ponctuel",
          "Toujours en retard",
          "Il n'aime pas l'équipe"
        ],
        "answer": 0,
        "whyDarija": "Motivé, sérieux, ponctuel w hani f équipe.",
        "whyEn": "Motivated, serious, punctual, calm in a team."
      }
    ],
    "keyPhrases": [
      {
        "fr": "Je vends au comptoir.",
        "oral": "J'vends au comptoir.",
        "darija": "Kanbi3 f comptoir.",
        "english": "I sell at the counter."
      },
      {
        "fr": "Je vérifie la fraîcheur.",
        "oral": "J'vérifie la fraîcheur.",
        "darija": "Kanchouf fraîcheur dyal produits.",
        "english": "I check freshness."
      },
      {
        "fr": "Je ne connais pas encore votre caisse.",
        "oral": "J'connais pas encore votre caisse.",
        "darija": "Ba9i ma kan3rafch la caisse dyalkom.",
        "english": "I don't know your till yet."
      },
      {
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montre-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "english": "Show me once, I learn fast."
      },
      {
        "fr": "Je peux vous aider ?",
        "oral": "J'peux vous aider ?",
        "darija": "Ne9der n3awnek?",
        "english": "Can I help you?"
      },
      {
        "fr": "Je suis motivé, sérieux et ponctuel.",
        "oral": "J'suis motivé, sérieux, toujours à l'heure.",
        "darija": "Ana motivé, sérieux w dima f lwa9t.",
        "english": "I am motivated, serious and punctual."
      }
    ],
    "vocab": [
      {
        "fr": "le comptoir",
        "darija": "lcomptoir",
        "english": "counter",
        "defFr": "La table longue où on vend.",
        "pos": "nom"
      },
      {
        "fr": "la vitrine",
        "darija": "lvitrine",
        "english": "display",
        "defFr": "Le verre où on montre les produits.",
        "pos": "nom"
      },
      {
        "fr": "la fraîcheur",
        "darija": "lfraîcheur",
        "english": "freshness",
        "defFr": "Quand un produit est nouveau.",
        "pos": "nom"
      },
      {
        "fr": "la caisse",
        "darija": "lcaisse",
        "english": "till",
        "defFr": "L'endroit où le client paie.",
        "pos": "nom"
      },
      {
        "fr": "accueillir",
        "darija": "nsta9bel",
        "english": "to welcome",
        "defFr": "Dire bonjour et bienvenue.",
        "pos": "verbe"
      },
      {
        "fr": "conseiller",
        "darija": "nsa7 / n3awen ykhtar",
        "english": "to advise",
        "defFr": "Aider à choisir.",
        "pos": "verbe"
      },
      {
        "fr": "ranger",
        "darija": "nrattab",
        "english": "to arrange",
        "defFr": "Mettre à sa place.",
        "pos": "verbe"
      },
      {
        "fr": "frais",
        "darija": "frais / jdid",
        "english": "fresh",
        "defFr": "Fait aujourd'hui, pas vieux.",
        "pos": "adjectif"
      },
      {
        "fr": "un client",
        "darija": "client",
        "english": "customer",
        "defFr": "La personne qui achète.",
        "pos": "nom"
      },
      {
        "fr": "motivé",
        "darija": "motivé",
        "english": "motivated",
        "defFr": "Qui veut vraiment travailler.",
        "pos": "adjectif"
      }
    ],
    "grammar": {
      "title": "Dire son expérience : imparfait + je veux apprendre",
      "note": {
        "darija": "Imparfait l expérience: je vendais, je livrais, je lavais. Men be3d: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "english": "Imparfait for experience: je vendais, je livrais, je lavais. Then: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "francais": "Imparfait pour l'expérience, puis la phrase honnête et motivée."
      },
      "linkView": "grammar"
    },
    "tenses": [
      {
        "form": "a appris",
        "tense": "passeCompose",
        "infinitive": "apprendre",
        "person": "il"
      },
      {
        "form": "a dit",
        "tense": "passeCompose",
        "infinitive": "dire",
        "person": "il"
      },
      {
        "form": "a fait",
        "tense": "passeCompose",
        "infinitive": "faire",
        "person": "il"
      },
      {
        "form": "commence",
        "tense": "present",
        "infinitive": "commencer",
        "person": "il"
      },
      {
        "form": "est",
        "tense": "present",
        "infinitive": "être",
        "person": "il"
      },
      {
        "form": "sourit",
        "tense": "present",
        "infinitive": "sourire",
        "person": "il"
      },
      {
        "form": "vendait",
        "tense": "imparfait",
        "infinitive": "vendre",
        "person": "il"
      },
      {
        "form": "connaissait",
        "tense": "imparfait",
        "infinitive": "connaître",
        "person": "il"
      },
      {
        "form": "travaillait",
        "tense": "imparfait",
        "infinitive": "travailler",
        "person": "il"
      },
      {
        "form": "demain",
        "tense": "futurSimple",
        "infinitive": "demain",
        "person": "il"
      }
    ],
    "expressions": [
      {
        "text": "montrez-moi une fois",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "english": "Show me once, I learn fast.",
        "defFr": "Phrase honnête et motivée."
      },
      {
        "text": "j'apprends vite",
        "darija": "ghadi nt3allem b zerba",
        "english": "I learn fast",
        "defFr": "Je comprends vite les choses nouvelles."
      }
    ],
    "extension": {
      "line": "Bien que les machines soient différentes, mon expérience reste utile et je m'adapte vite.",
      "question": "Pourquoi l'expérience d'Adam reste utile malgré des machines différentes ?",
      "answerHint": {
        "darija": "Hit lkhedma bhal bhal, ghir l'outil tbdel.",
        "english": "Because the work is the same, only the tool changed.",
        "francais": "Parce que le travail est le même, seul l'outil change."
      }
    },
    "level": "A2"
  },
  {
    "id": "logistique-livreur-coursier",
    "seasonId": "saison-logistique",
    "n": 7,
    "titleFr": "Livreur coursier : commandes et délais",
    "titleDarija": "Livreur: commandes w délais",
    "titleEn": "Courier: orders and deadlines",
    "emoji": "🛵",
    "scene": {
      "darija": "Adam livreur: commandes, application jdida, délais.",
      "english": "Adam courier: orders, new app, deadlines.",
      "francais": "Adam livreur : commandes, nouvelle application, délais."
    },
    "paragraphs": [
      "Mardi, Adam commence comme livreur coursier. Avant, au Maroc, il livrait des commandes chaque jour et il connaissait toutes les rues. Ici, les adresses sont nouvelles et tout est sur une application.",
      "Le chef d'équipe, Mehdi, montre l'application. Adam vérifie chaque commande avant de partir : le nom, l'adresse, le bon de livraison. Il prend le métro, puis il marche vite dans la rue.",
      "À quatorze heures, un client n'est pas là. Adam appelle, il attend cinq minutes, puis il écrit un message poli. Le client répond : il arrive. Adam livre à l'heure et le client signe le bon.",
      "Le soir, Mehdi regarde les délais : zéro retard. Demain, Adam fera la tournée du soir tout seul. Il sourit : l'application est nouvelle, mais le travail, il le connaît déjà. Hier, Adam a appris vite et il a dit calmement : montrez-moi une fois, j'apprends vite, je veux apprendre et bien travailler en équipe, comme quand il travaillait le soir."
    ],
    "dialogue": [
      {
        "speaker": "Mehdi",
        "formal": "Adam, tu vérifies les commandes avant de partir ?",
        "oral": "Adam, tu vérifies les commandes avant de partir, hein ?",
        "darija": "Adam, kat2akked commandes 9bel ma temchi?",
        "english": "Adam, you check the orders before leaving?",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Oui, je vérifie chaque commande avant de partir.",
        "oral": "Oui, j'vérifie chaque commande avant de partir.",
        "darija": "Iyeh, kan2akked koul commande 9bel ma nemchi.",
        "english": "Yes, I check every order before leaving.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Je ne connais pas encore votre application.",
        "oral": "J'connais pas encore votre appli.",
        "darija": "Ba9i ma kan3rafch l'application dyalkom.",
        "english": "I don't know your app yet.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Mehdi",
        "formal": "Regarde, je te montre une fois.",
        "oral": "Regarde, j'te montre une fois, c'est facile.",
        "darija": "Chouf, ghadi nwarrrik marra wa7da.",
        "english": "Look, I'll show you once.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Client",
        "formal": "Bonjour, c'est pour moi, merci !",
        "oral": "Bonjour, c'est pour moi, merci beaucoup !",
        "darija": "Salam, hadi dyali, choukran!",
        "english": "Hello, that's for me, thank you!",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Voici votre commande. Vous signez ici, s'il vous plaît ?",
        "oral": "Voici votre commande. Vous signez ici, s'il vous plaît ? Merci.",
        "darija": "Hadi commande dyalek. Sinyi hna, 3afak?",
        "english": "Here is your order. Sign here, please?",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      }
    ],
    "decisions": [
      {
        "promptFr": "La machine / l'outil est nouveau. Que dit Adam ?",
        "prompt": {
          "darija": "L'outil jdid. Chno ygoul Adam?",
          "english": "The tool is new. What does Adam say?",
          "francais": "L'outil est nouveau. Que dit Adam ?"
        },
        "options": [
          {
            "text": "Je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
            "outcome": {
              "darija": "Sari7 w motivé: chef kay3awno.",
              "english": "Honest and motivated: the boss helps him.",
              "francais": "Honnête et motivé : le chef l'aide."
            },
            "good": true
          },
          {
            "text": "Oui oui, je connais tout.",
            "outcome": {
              "darija": "Ghadi yghlat w ykhaff ygoul.",
              "english": "He will make mistakes and be afraid to say.",
              "francais": "Il va se tromper et avoir peur de le dire."
            }
          }
        ]
      },
      {
        "promptFr": "Le rythme devient rapide. Que fait Adam ?",
        "prompt": {
          "darija": "Rythme wlla sri3. Chno ydir Adam?",
          "english": "The pace gets fast. What does Adam do?",
          "francais": "Le rythme devient rapide. Que fait Adam ?"
        },
        "options": [
          {
            "text": "Il reste calme et il suit les consignes.",
            "outcome": {
              "darija": "Khedma mzyana, bla stress.",
              "english": "Good work, no stress.",
              "francais": "Bon travail, sans stress."
            },
            "good": true
          },
          {
            "text": "Il panique et il part.",
            "outcome": {
              "darija": "Chef ma ghadi y3awed y3ayyet lih.",
              "english": "The boss won't call him again.",
              "francais": "Le chef ne le rappellera pas."
            }
          }
        ]
      }
    ],
    "roleplay": {
      "npc": "Mehdi",
      "npcLine": "Tu connais notre application ?",
      "prompt": {
        "darija": "Jawb b saraha w talab ywarrrik marra wa7da.",
        "english": "Answer honestly and ask to be shown once.",
        "francais": "Réponds honnêtement et demande qu'on te montre une fois."
      },
      "keywordGroups": [
        [
          "connais",
          "pas encore"
        ],
        [
          "montre",
          "montrez"
        ],
        [
          "apprends",
          "vite"
        ]
      ],
      "tenseMarkers": [],
      "polite": "either",
      "modelFormal": "Je ne connais pas encore votre application. Montre-moi une fois, j'apprends vite.",
      "modelOral": "J'connais pas encore votre appli. Montre-moi une fois, j'apprends vite.",
      "correction": {
        "darija": "Joumal 9sar w sari7in: chno kent katdir, chno ba9i ma kat3rafch, warrini marra.",
        "english": "Short honest lines: what you did, what you don't know yet, show me once.",
        "francais": "Phrases courtes et honnêtes : ce que tu faisais, ce que tu ne connais pas encore, montrez-moi une fois."
      }
    },
    "questions": [
      {
        "q": "Adam a de l'expérience ?",
        "options": [
          "Oui, dans plusieurs métiers",
          "Non, jamais travaillé",
          "Seulement à l'école"
        ],
        "answer": 0,
        "whyDarija": "Adam 3endo expérience f bzaf dyal métiers.",
        "whyEn": "Adam has experience in several jobs."
      },
      {
        "q": "Que dit Adam devant un outil nouveau ?",
        "options": [
          "Je connais tout",
          "Montrez-moi une fois, j'apprends vite",
          "Je pars"
        ],
        "answer": 1,
        "whyDarija": "Kaygoul sara7a w kaytleb ywarrriwh marra.",
        "whyEn": "He is honest and asks to be shown once."
      },
      {
        "q": "Adam est disponible quand ?",
        "options": [
          "Dans un mois",
          "Jamais le week-end",
          "Immédiatement, semaine et week-end"
        ],
        "answer": 2,
        "whyDarija": "Disponible daba, semaine w week-end.",
        "whyEn": "Available now, weekdays and weekends."
      },
      {
        "q": "Ses qualités ?",
        "options": [
          "Motivé, sérieux, ponctuel",
          "Toujours en retard",
          "Il n'aime pas l'équipe"
        ],
        "answer": 0,
        "whyDarija": "Motivé, sérieux, ponctuel w hani f équipe.",
        "whyEn": "Motivated, serious, punctual, calm in a team."
      }
    ],
    "keyPhrases": [
      {
        "fr": "Je vérifie chaque commande avant de partir.",
        "oral": "J'vérifie chaque commande avant de partir.",
        "darija": "Kan2akked koul commande 9bel ma nemchi.",
        "english": "I check every order before leaving."
      },
      {
        "fr": "Je livre à l'heure.",
        "oral": "J'livre à l'heure.",
        "darija": "Kanwessel f lwa9t.",
        "english": "I deliver on time."
      },
      {
        "fr": "Je respecte les délais.",
        "oral": "J'respecte les délais.",
        "darija": "Kan7tarem les délais.",
        "english": "I respect deadlines."
      },
      {
        "fr": "Je ne connais pas encore votre application.",
        "oral": "J'connais pas encore votre appli.",
        "darija": "Ba9i ma kan3rafch l'application dyalkom.",
        "english": "I don't know your app yet."
      },
      {
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montre-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "english": "Show me once, I learn fast."
      },
      {
        "fr": "Vous signez ici, s'il vous plaît ?",
        "oral": "Vous signez ici, s'il vous plaît ? Merci.",
        "darija": "Sinyi hna, 3afak?",
        "english": "Sign here, please?"
      }
    ],
    "vocab": [
      {
        "fr": "le bon de livraison",
        "darija": "lbon dyal livraison",
        "english": "delivery note",
        "defFr": "Le papier de la livraison.",
        "pos": "nom"
      },
      {
        "fr": "vérifier",
        "darija": "n2akked / nchouf mzyan",
        "english": "to check",
        "defFr": "Regarder si c'est complet.",
        "pos": "verbe"
      },
      {
        "fr": "le délai",
        "darija": "ldélai / lwa9t lm7added",
        "english": "deadline",
        "defFr": "Le temps maximum pour faire.",
        "pos": "nom"
      },
      {
        "fr": "encaisser",
        "darija": "nst9bel lflouss",
        "english": "to take payment",
        "defFr": "Prendre l'argent du client.",
        "pos": "verbe"
      },
      {
        "fr": "une commande",
        "darija": "commande",
        "english": "order",
        "defFr": "Ce que le client veut recevoir.",
        "pos": "nom"
      },
      {
        "fr": "une adresse",
        "darija": "3onwan",
        "english": "address",
        "defFr": "La rue et le numéro.",
        "pos": "nom"
      },
      {
        "fr": "signer",
        "darija": "nsinyi",
        "english": "to sign",
        "defFr": "Écrire son nom sur un papier.",
        "pos": "verbe"
      },
      {
        "fr": "les transports",
        "darija": "transports / métro w bus",
        "english": "public transport",
        "defFr": "Métro, bus, train dans la ville.",
        "pos": "nom"
      },
      {
        "fr": "à l'heure",
        "darija": "f lwa9t",
        "english": "on time",
        "defFr": "Ni tôt, ni en retard.",
        "pos": "expression"
      },
      {
        "fr": "rapide",
        "darija": "sri3",
        "english": "fast",
        "defFr": "Qui va vite.",
        "pos": "adjectif"
      }
    ],
    "grammar": {
      "title": "Dire son expérience : imparfait + je veux apprendre",
      "note": {
        "darija": "Imparfait l expérience: je vendais, je livrais, je lavais. Men be3d: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "english": "Imparfait for experience: je vendais, je livrais, je lavais. Then: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "francais": "Imparfait pour l'expérience, puis la phrase honnête et motivée."
      },
      "linkView": "grammar"
    },
    "tenses": [
      {
        "form": "a appris",
        "tense": "passeCompose",
        "infinitive": "apprendre",
        "person": "il"
      },
      {
        "form": "a dit",
        "tense": "passeCompose",
        "infinitive": "dire",
        "person": "il"
      },
      {
        "form": "commence",
        "tense": "present",
        "infinitive": "commencer",
        "person": "il"
      },
      {
        "form": "est",
        "tense": "present",
        "infinitive": "être",
        "person": "il"
      },
      {
        "form": "sourit",
        "tense": "present",
        "infinitive": "sourire",
        "person": "il"
      },
      {
        "form": "connaissait",
        "tense": "imparfait",
        "infinitive": "connaître",
        "person": "il"
      },
      {
        "form": "livrait",
        "tense": "imparfait",
        "infinitive": "livrer",
        "person": "il"
      },
      {
        "form": "travaillait",
        "tense": "imparfait",
        "infinitive": "travailler",
        "person": "il"
      },
      {
        "form": "demain",
        "tense": "futurSimple",
        "infinitive": "demain",
        "person": "il"
      },
      {
        "form": "fera",
        "tense": "futurSimple",
        "infinitive": "faire",
        "person": "il"
      }
    ],
    "expressions": [
      {
        "text": "montrez-moi une fois",
        "darija": "Ba9i ma kan3rafch l'application dyalkom.",
        "english": "I don't know your app yet.",
        "defFr": "Phrase honnête et motivée."
      },
      {
        "text": "j'apprends vite",
        "darija": "ghadi nt3allem b zerba",
        "english": "I learn fast",
        "defFr": "Je comprends vite les choses nouvelles."
      }
    ],
    "extension": {
      "line": "Bien que les machines soient différentes, mon expérience reste utile et je m'adapte vite.",
      "question": "Pourquoi l'expérience d'Adam reste utile malgré des machines différentes ?",
      "answerHint": {
        "darija": "Hit lkhedma bhal bhal, ghir l'outil tbdel.",
        "english": "Because the work is the same, only the tool changed.",
        "francais": "Parce que le travail est le même, seul l'outil change."
      }
    },
    "level": "A2"
  },
  {
    "id": "resto-plonge-machine",
    "seasonId": "saison-restaurant",
    "n": 7,
    "titleFr": "La plonge : la grande machine",
    "titleDarija": "La plonge: la machine lkbira",
    "titleEn": "Dish pit: the big machine",
    "emoji": "🍽️",
    "scene": {
      "darija": "Adam f la plonge: 100 couverts, machine jdida, aide cuisine.",
      "english": "Adam at the dish pit: 100 covers, new machine, kitchen help.",
      "francais": "Adam à la plonge : cent couverts, nouvelle machine, aide cuisine."
    },
    "paragraphs": [
      "Vendredi soir, le snack est plein : cent couverts. Adam est à la plonge. Avant, au Maroc, il lavait la vaisselle à la main, lentement, assiette par assiette. Ici, il y a une grande machine qui fait tout en deux minutes.",
      "Le chef Karim montre la machine une fois. Adam écoute, il regarde les boutons, puis il met les assiettes, les verres et les couverts dans les paniers. La machine démarre : eau chaude, bruit, vapeur partout.",
      "Pendant le service, Adam aide aussi en cuisine : il prépare les ingrédients, la mise en place pour demain. Il passe d'une tâche à l'autre, calme, même quand le rythme est très rapide.",
      "À la fermeture, Adam dégraisse les plans de cuisson et il sort les déchets. Karim dit : bon travail. Demain, Adam fera le service du midi tout seul à la plonge. La machine ne lui fait plus peur. Hier, Adam a appris vite et il a dit calmement : montrez-moi une fois, j'apprends vite, je veux apprendre et bien travailler en équipe, comme quand il travaillait le soir."
    ],
    "dialogue": [
      {
        "speaker": "Karim",
        "formal": "Adam, tu connais la machine ?",
        "oral": "Adam, tu connais la machine, toi ?",
        "darija": "Adam, kat3raf la machine?",
        "english": "Adam, do you know the machine?",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Au Maroc, je lavais souvent à la main.",
        "oral": "Au Maroc, j'lavais souvent à la main.",
        "darija": "F lmaghrib, kent kanghsel bzaf b yeddi.",
        "english": "In Morocco, I often washed by hand.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Je ne connais pas encore votre machine.",
        "oral": "J'connais pas encore votre machine.",
        "darija": "Ba9i ma kan3rafch la machine dyalkom.",
        "english": "I don't know your machine yet.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Karim",
        "formal": "D'accord, je te montre une fois.",
        "oral": "D'accord, j'te montre une fois, regarde.",
        "darija": "Wakha, ghadi nwarrrik marra wa7da.",
        "english": "Okay, I'll show you once.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montre-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "english": "Show me once, I learn fast.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Karim",
        "formal": "Parfait. Après, la mise en place.",
        "oral": "Parfait. Après, la mise en place, hein.",
        "darija": "Mzyan. Men be3d, la mise en place.",
        "english": "Perfect. After, the mise en place.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      }
    ],
    "decisions": [
      {
        "promptFr": "La machine / l'outil est nouveau. Que dit Adam ?",
        "prompt": {
          "darija": "L'outil jdid. Chno ygoul Adam?",
          "english": "The tool is new. What does Adam say?",
          "francais": "L'outil est nouveau. Que dit Adam ?"
        },
        "options": [
          {
            "text": "Je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
            "outcome": {
              "darija": "Sari7 w motivé: chef kay3awno.",
              "english": "Honest and motivated: the boss helps him.",
              "francais": "Honnête et motivé : le chef l'aide."
            },
            "good": true
          },
          {
            "text": "Oui oui, je connais tout.",
            "outcome": {
              "darija": "Ghadi yghlat w ykhaff ygoul.",
              "english": "He will make mistakes and be afraid to say.",
              "francais": "Il va se tromper et avoir peur de le dire."
            }
          }
        ]
      },
      {
        "promptFr": "Le rythme devient rapide. Que fait Adam ?",
        "prompt": {
          "darija": "Rythme wlla sri3. Chno ydir Adam?",
          "english": "The pace gets fast. What does Adam do?",
          "francais": "Le rythme devient rapide. Que fait Adam ?"
        },
        "options": [
          {
            "text": "Il reste calme et il suit les consignes.",
            "outcome": {
              "darija": "Khedma mzyana, bla stress.",
              "english": "Good work, no stress.",
              "francais": "Bon travail, sans stress."
            },
            "good": true
          },
          {
            "text": "Il panique et il part.",
            "outcome": {
              "darija": "Chef ma ghadi y3awed y3ayyet lih.",
              "english": "The boss won't call him again.",
              "francais": "Le chef ne le rappellera pas."
            }
          }
        ]
      }
    ],
    "roleplay": {
      "npc": "Karim",
      "npcLine": "Tu connais notre machine de plonge ?",
      "prompt": {
        "darija": "Jawb: f lmaghrib b lyed, ba9i ma kat3rafch la machine, warrini marra.",
        "english": "Answer: by hand in Morocco, don't know the machine yet, show me once.",
        "francais": "Réponds : à la main au Maroc, je ne connais pas encore la machine, montrez-moi une fois."
      },
      "keywordGroups": [
        [
          "main"
        ],
        [
          "connais",
          "pas encore"
        ],
        [
          "montre",
          "montrez"
        ],
        [
          "apprends",
          "vite"
        ]
      ],
      "tenseMarkers": [],
      "polite": "either",
      "modelFormal": "Au Maroc, je lavais à la main. Je ne connais pas encore votre machine. Montre-moi une fois, j'apprends vite.",
      "modelOral": "Au Maroc, j'lavais à la main. J'connais pas encore votre machine. Montre-moi une fois, j'apprends vite.",
      "correction": {
        "darija": "Joumal 9sar w sari7in: chno kent katdir, chno ba9i ma kat3rafch, warrini marra.",
        "english": "Short honest lines: what you did, what you don't know yet, show me once.",
        "francais": "Phrases courtes et honnêtes : ce que tu faisais, ce que tu ne connais pas encore, montrez-moi une fois."
      }
    },
    "questions": [
      {
        "q": "Adam a de l'expérience ?",
        "options": [
          "Oui, dans plusieurs métiers",
          "Non, jamais travaillé",
          "Seulement à l'école"
        ],
        "answer": 0,
        "whyDarija": "Adam 3endo expérience f bzaf dyal métiers.",
        "whyEn": "Adam has experience in several jobs."
      },
      {
        "q": "Que dit Adam devant un outil nouveau ?",
        "options": [
          "Je connais tout",
          "Montrez-moi une fois, j'apprends vite",
          "Je pars"
        ],
        "answer": 1,
        "whyDarija": "Kaygoul sara7a w kaytleb ywarrriwh marra.",
        "whyEn": "He is honest and asks to be shown once."
      },
      {
        "q": "Adam est disponible quand ?",
        "options": [
          "Dans un mois",
          "Jamais le week-end",
          "Immédiatement, semaine et week-end"
        ],
        "answer": 2,
        "whyDarija": "Disponible daba, semaine w week-end.",
        "whyEn": "Available now, weekdays and weekends."
      },
      {
        "q": "Ses qualités ?",
        "options": [
          "Motivé, sérieux, ponctuel",
          "Toujours en retard",
          "Il n'aime pas l'équipe"
        ],
        "answer": 0,
        "whyDarija": "Motivé, sérieux, ponctuel w hani f équipe.",
        "whyEn": "Motivated, serious, punctual, calm in a team."
      }
    ],
    "keyPhrases": [
      {
        "fr": "Au Maroc, je lavais souvent à la main.",
        "oral": "Au Maroc, j'lavais souvent à la main.",
        "darija": "F lmaghrib, kent kanghsel bzaf b yeddi.",
        "english": "In Morocco, I often washed by hand."
      },
      {
        "fr": "Je ne connais pas encore votre machine.",
        "oral": "J'connais pas encore votre machine.",
        "darija": "Ba9i ma kan3rafch la machine dyalkom.",
        "english": "I don't know your machine yet."
      },
      {
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montre-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "english": "Show me once, I learn fast."
      },
      {
        "fr": "Je prépare la mise en place.",
        "oral": "J'prépare la mise en place.",
        "darija": "Kan7adder la mise en place.",
        "english": "I prepare the mise en place."
      },
      {
        "fr": "Je reste calme et je travaille vite.",
        "oral": "J'reste calme et j'travaille vite.",
        "darija": "Kanb9a hani w kankhdem b zerba.",
        "english": "I stay calm and work fast."
      },
      {
        "fr": "Je veux apprendre.",
        "oral": "Je veux apprendre, vraiment.",
        "darija": "Bghit nt3allem.",
        "english": "I want to learn."
      }
    ],
    "vocab": [
      {
        "fr": "la plonge",
        "darija": "la plonge",
        "english": "dish pit",
        "defFr": "L'endroit où on lave la vaisselle.",
        "pos": "nom"
      },
      {
        "fr": "la vaisselle",
        "darija": "lma3en",
        "english": "dishes",
        "defFr": "Assiettes, verres, casseroles.",
        "pos": "nom"
      },
      {
        "fr": "les couverts",
        "darija": "les couverts",
        "english": "cutlery/covers",
        "defFr": "Fourchettes ; aussi nombre de clients.",
        "pos": "nom"
      },
      {
        "fr": "les ustensiles",
        "darija": "les ustensiles",
        "english": "utensils",
        "defFr": "Les outils pour cuisiner.",
        "pos": "nom"
      },
      {
        "fr": "la mise en place",
        "darija": "la mise en place",
        "english": "prep",
        "defFr": "Préparer tout avant le service.",
        "pos": "nom"
      },
      {
        "fr": "dégraisser",
        "darija": "nne99i ddohn",
        "english": "to degrease",
        "defFr": "Nettoyer la graisse.",
        "pos": "verbe"
      },
      {
        "fr": "le plan de cuisson",
        "darija": "plan de cuisson",
        "english": "cooking surface",
        "defFr": "L'endroit chaud où on cuisine.",
        "pos": "nom"
      },
      {
        "fr": "les déchets",
        "darija": "les déchets / zbel",
        "english": "waste",
        "defFr": "Les restes qu'on jette.",
        "pos": "nom"
      },
      {
        "fr": "à la main",
        "darija": "b lyed",
        "english": "by hand",
        "defFr": "Avec les mains, sans machine.",
        "pos": "expression"
      },
      {
        "fr": "calme",
        "darija": "hani",
        "english": "calm",
        "defFr": "Sans stress.",
        "pos": "adjectif"
      }
    ],
    "grammar": {
      "title": "Dire son expérience : imparfait + je veux apprendre",
      "note": {
        "darija": "Imparfait l expérience: je vendais, je livrais, je lavais. Men be3d: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "english": "Imparfait for experience: je vendais, je livrais, je lavais. Then: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "francais": "Imparfait pour l'expérience, puis la phrase honnête et motivée."
      },
      "linkView": "grammar"
    },
    "tenses": [
      {
        "form": "a appris",
        "tense": "passeCompose",
        "infinitive": "apprendre",
        "person": "il"
      },
      {
        "form": "a dit",
        "tense": "passeCompose",
        "infinitive": "dire",
        "person": "il"
      },
      {
        "form": "est",
        "tense": "present",
        "infinitive": "être",
        "person": "il"
      },
      {
        "form": "lavait",
        "tense": "imparfait",
        "infinitive": "laver",
        "person": "il"
      },
      {
        "form": "travaillait",
        "tense": "imparfait",
        "infinitive": "travailler",
        "person": "il"
      },
      {
        "form": "demain",
        "tense": "futurSimple",
        "infinitive": "demain",
        "person": "il"
      },
      {
        "form": "fera",
        "tense": "futurSimple",
        "infinitive": "faire",
        "person": "il"
      },
      {
        "form": "regarde",
        "tense": "present",
        "infinitive": "regarder",
        "person": "il"
      },
      {
        "form": "montre",
        "tense": "present",
        "infinitive": "montrer",
        "person": "il"
      },
      {
        "form": "prépare",
        "tense": "present",
        "infinitive": "préparer",
        "person": "il"
      }
    ],
    "expressions": [
      {
        "text": "montrez-moi une fois",
        "darija": "Kan7adder la mise en place.",
        "english": "I prepare the mise en place.",
        "defFr": "Phrase honnête et motivée."
      },
      {
        "text": "j'apprends vite",
        "darija": "ghadi nt3allem b zerba",
        "english": "I learn fast",
        "defFr": "Je comprends vite les choses nouvelles."
      }
    ],
    "extension": {
      "line": "Bien que les machines soient différentes, mon expérience reste utile et je m'adapte vite.",
      "question": "Pourquoi l'expérience d'Adam reste utile malgré des machines différentes ?",
      "answerHint": {
        "darija": "Hit lkhedma bhal bhal, ghir l'outil tbdel.",
        "english": "Because the work is the same, only the tool changed.",
        "francais": "Parce que le travail est le même, seul l'outil change."
      }
    },
    "level": "A2"
  },
  {
    "id": "hotel-nuit-lingerie",
    "seasonId": "saison-hotel",
    "n": 7,
    "titleFr": "Hôtel : la nuit et la lingerie",
    "titleDarija": "Hôtel: lil w lingerie",
    "titleEn": "Hotel: night and laundry",
    "emoji": "🌙",
    "scene": {
      "darija": "Adam f hôtel b lil: clients, réassort, lingerie.",
      "english": "Adam in a hotel at night: guests, restocking, laundry.",
      "francais": "Adam à l'hôtel la nuit : clients, réassort, lingerie."
    },
    "paragraphs": [
      "À vingt-trois heures, l'hôtel est calme. Adam commence son service de nuit. Avant, il travaillait déjà la nuit dans un hôtel : il répondait aux demandes des clients et il connaissait le silence des couloirs.",
      "Un client appelle : il veut des serviettes propres. Adam monte à l'étage, il donne les serviettes et il fait le réassort du service en chambre. Le client dit merci, Adam sourit et redescend doucement.",
      "Ensuite, Adam va à la lingerie. Il lave, il sèche, il plie et il compte le linge : draps, serviettes, taies. Les machines sont professionnelles, plus grandes que celles qu'il connaissait, mais le travail est le même.",
      "À six heures, les réserves de chaque étage sont pleines. La responsable arrive et elle voit tout propre. Demain nuit, Adam fera le service tout seul. Il est fatigué, mais content de son travail. Hier, Adam a appris vite et il a dit calmement : montrez-moi une fois, j'apprends vite, je veux apprendre et bien travailler en équipe, comme quand il travaillait le soir."
    ],
    "dialogue": [
      {
        "speaker": "Cliente",
        "formal": "Bonsoir, je voudrais des serviettes propres.",
        "oral": "Bonsoir, des serviettes propres, s'il vous plaît.",
        "darija": "Msa lkhir, bghit serviettes n9iyin.",
        "english": "Good evening, I'd like clean towels.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Bien sûr madame, j'arrive tout de suite.",
        "oral": "Bien sûr madame, j'arrive de suite.",
        "darija": "B ttab3 madame, ghadi nji daba.",
        "english": "Of course, I'm coming right away.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Responsable",
        "formal": "Adam, le réassort est fait ?",
        "oral": "Adam, le réassort, c'est fait ?",
        "darija": "Adam, réassort tsala?",
        "english": "Adam, is the restocking done?",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Oui, je remplis les réserves de chaque étage.",
        "oral": "Oui, j'remplis les réserves de chaque étage.",
        "darija": "Iyeh, kan3ammer les réserves dyal koul étage.",
        "english": "Yes, I fill the stockrooms on each floor.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Je ne connais pas encore vos machines.",
        "oral": "J'connais pas encore vos machines.",
        "darija": "Ba9i ma kan3rafch les machines dyalkom.",
        "english": "I don't know your machines yet.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      },
      {
        "speaker": "Responsable",
        "formal": "Je te montre une fois, regarde.",
        "oral": "J'te montre une fois, regarde bien.",
        "darija": "Ghadi nwarrrik marra wa7da, chouf mzyan.",
        "english": "I'll show you once, watch carefully.",
        "register": {
          "darija": "Tu m3a collègue: sahla.",
          "english": "Tu with a colleague: friendly.",
          "francais": "Tu avec un collègue : simple et amical."
        }
      }
    ],
    "decisions": [
      {
        "promptFr": "La machine / l'outil est nouveau. Que dit Adam ?",
        "prompt": {
          "darija": "L'outil jdid. Chno ygoul Adam?",
          "english": "The tool is new. What does Adam say?",
          "francais": "L'outil est nouveau. Que dit Adam ?"
        },
        "options": [
          {
            "text": "Je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
            "outcome": {
              "darija": "Sari7 w motivé: chef kay3awno.",
              "english": "Honest and motivated: the boss helps him.",
              "francais": "Honnête et motivé : le chef l'aide."
            },
            "good": true
          },
          {
            "text": "Oui oui, je connais tout.",
            "outcome": {
              "darija": "Ghadi yghlat w ykhaff ygoul.",
              "english": "He will make mistakes and be afraid to say.",
              "francais": "Il va se tromper et avoir peur de le dire."
            }
          }
        ]
      },
      {
        "promptFr": "Le rythme devient rapide. Que fait Adam ?",
        "prompt": {
          "darija": "Rythme wlla sri3. Chno ydir Adam?",
          "english": "The pace gets fast. What does Adam do?",
          "francais": "Le rythme devient rapide. Que fait Adam ?"
        },
        "options": [
          {
            "text": "Il reste calme et il suit les consignes.",
            "outcome": {
              "darija": "Khedma mzyana, bla stress.",
              "english": "Good work, no stress.",
              "francais": "Bon travail, sans stress."
            },
            "good": true
          },
          {
            "text": "Il panique et il part.",
            "outcome": {
              "darija": "Chef ma ghadi y3awed y3ayyet lih.",
              "english": "The boss won't call him again.",
              "francais": "Le chef ne le rappellera pas."
            }
          }
        ]
      }
    ],
    "roleplay": {
      "npc": "Responsable",
      "npcLine": "Tu connais nos machines de lingerie ?",
      "prompt": {
        "darija": "Jawb b saraha w talab twarrrik marra wa7da.",
        "english": "Answer honestly and ask to be shown once.",
        "francais": "Réponds honnêtement et demande qu'on te montre une fois."
      },
      "keywordGroups": [
        [
          "connais",
          "pas encore"
        ],
        [
          "montre",
          "montrez"
        ],
        [
          "apprends",
          "vite"
        ]
      ],
      "tenseMarkers": [],
      "polite": "either",
      "modelFormal": "Je ne connais pas encore vos machines. Montre-moi une fois, j'apprends vite.",
      "modelOral": "J'connais pas encore vos machines. Montre-moi une fois, j'apprends vite.",
      "correction": {
        "darija": "Joumal 9sar w sari7in: chno kent katdir, chno ba9i ma kat3rafch, warrini marra.",
        "english": "Short honest lines: what you did, what you don't know yet, show me once.",
        "francais": "Phrases courtes et honnêtes : ce que tu faisais, ce que tu ne connais pas encore, montrez-moi une fois."
      }
    },
    "questions": [
      {
        "q": "Adam a de l'expérience ?",
        "options": [
          "Oui, dans plusieurs métiers",
          "Non, jamais travaillé",
          "Seulement à l'école"
        ],
        "answer": 0,
        "whyDarija": "Adam 3endo expérience f bzaf dyal métiers.",
        "whyEn": "Adam has experience in several jobs."
      },
      {
        "q": "Que dit Adam devant un outil nouveau ?",
        "options": [
          "Je connais tout",
          "Montrez-moi une fois, j'apprends vite",
          "Je pars"
        ],
        "answer": 1,
        "whyDarija": "Kaygoul sara7a w kaytleb ywarrriwh marra.",
        "whyEn": "He is honest and asks to be shown once."
      },
      {
        "q": "Adam est disponible quand ?",
        "options": [
          "Dans un mois",
          "Jamais le week-end",
          "Immédiatement, semaine et week-end"
        ],
        "answer": 2,
        "whyDarija": "Disponible daba, semaine w week-end.",
        "whyEn": "Available now, weekdays and weekends."
      },
      {
        "q": "Ses qualités ?",
        "options": [
          "Motivé, sérieux, ponctuel",
          "Toujours en retard",
          "Il n'aime pas l'équipe"
        ],
        "answer": 0,
        "whyDarija": "Motivé, sérieux, ponctuel w hani f équipe.",
        "whyEn": "Motivated, serious, punctual, calm in a team."
      }
    ],
    "keyPhrases": [
      {
        "fr": "Je réponds aux demandes des clients.",
        "oral": "J'réponds aux demandes des clients.",
        "darija": "Kanjawb 3la demandes dyal clients.",
        "english": "I answer guest requests."
      },
      {
        "fr": "Je fais le réassort du service en chambre.",
        "oral": "J'fais le réassort du service en chambre.",
        "darija": "Kandir réassort dyal service en chambre.",
        "english": "I restock room service."
      },
      {
        "fr": "Je plie et je compte le linge.",
        "oral": "J'plie et j'compte le linge.",
        "darija": "Kantwi w kan7seb linge.",
        "english": "I fold and count the linen."
      },
      {
        "fr": "Je ne connais pas encore vos machines.",
        "oral": "J'connais pas encore vos machines.",
        "darija": "Ba9i ma kan3rafch les machines dyalkom.",
        "english": "I don't know your machines yet."
      },
      {
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montre-moi une fois, j'apprends vite, promis.",
        "darija": "Warrini marra wa7da, ghadi nt3allem b zerba.",
        "english": "Show me once, I learn fast."
      },
      {
        "fr": "La nuit et les horaires décalés me conviennent.",
        "oral": "La nuit, les horaires décalés, ça me va.",
        "darija": "Lil w horaires décalés mzyanin liya.",
        "english": "Nights and split hours suit me."
      }
    ],
    "vocab": [
      {
        "fr": "la lingerie",
        "darija": "la lingerie",
        "english": "laundry",
        "defFr": "L'endroit où on lave le linge.",
        "pos": "nom"
      },
      {
        "fr": "le réassort",
        "darija": "réassort",
        "english": "restocking",
        "defFr": "Remettre des produits.",
        "pos": "nom"
      },
      {
        "fr": "le service en chambre",
        "darija": "service en chambre",
        "english": "room service",
        "defFr": "Apporter à manger dans la chambre.",
        "pos": "nom"
      },
      {
        "fr": "plier",
        "darija": "ntwi",
        "english": "to fold",
        "defFr": "Mettre le linge en forme propre.",
        "pos": "verbe"
      },
      {
        "fr": "compter",
        "darija": "n7seb",
        "english": "to count",
        "defFr": "Dire combien il y en a.",
        "pos": "verbe"
      },
      {
        "fr": "la réserve",
        "darija": "la réserve",
        "english": "stockroom",
        "defFr": "La pièce où on garde les produits.",
        "pos": "nom"
      },
      {
        "fr": "un étage",
        "darija": "étage / taba9",
        "english": "floor",
        "defFr": "Un niveau du bâtiment.",
        "pos": "nom"
      },
      {
        "fr": "le linge",
        "darija": "linge",
        "english": "linen",
        "defFr": "Draps et serviettes.",
        "pos": "nom"
      },
      {
        "fr": "propre",
        "darija": "n9i",
        "english": "clean",
        "defFr": "Pas sale.",
        "pos": "adjectif"
      },
      {
        "fr": "la nuit",
        "darija": "lil",
        "english": "night",
        "defFr": "Quand il fait noir.",
        "pos": "nom"
      }
    ],
    "grammar": {
      "title": "Dire son expérience : imparfait + je veux apprendre",
      "note": {
        "darija": "Imparfait l expérience: je vendais, je livrais, je lavais. Men be3d: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "english": "Imparfait for experience: je vendais, je livrais, je lavais. Then: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "francais": "Imparfait pour l'expérience, puis la phrase honnête et motivée."
      },
      "linkView": "grammar"
    },
    "tenses": [
      {
        "form": "a appris",
        "tense": "passeCompose",
        "infinitive": "apprendre",
        "person": "il"
      },
      {
        "form": "a dit",
        "tense": "passeCompose",
        "infinitive": "dire",
        "person": "il"
      },
      {
        "form": "commence",
        "tense": "present",
        "infinitive": "commencer",
        "person": "il"
      },
      {
        "form": "est",
        "tense": "present",
        "infinitive": "être",
        "person": "il"
      },
      {
        "form": "sourit",
        "tense": "present",
        "infinitive": "sourire",
        "person": "il"
      },
      {
        "form": "connaissait",
        "tense": "imparfait",
        "infinitive": "connaître",
        "person": "il"
      },
      {
        "form": "travaillait",
        "tense": "imparfait",
        "infinitive": "travailler",
        "person": "il"
      },
      {
        "form": "répondait",
        "tense": "imparfait",
        "infinitive": "répondre",
        "person": "il"
      },
      {
        "form": "demain",
        "tense": "futurSimple",
        "infinitive": "demain",
        "person": "il"
      },
      {
        "form": "fera",
        "tense": "futurSimple",
        "infinitive": "faire",
        "person": "il"
      }
    ],
    "expressions": [
      {
        "text": "montrez-moi une fois",
        "darija": "Ba9i ma kan3rafch les machines dyalkom.",
        "english": "I don't know your machines yet.",
        "defFr": "Phrase honnête et motivée."
      },
      {
        "text": "j'apprends vite",
        "darija": "ghadi nt3allem b zerba",
        "english": "I learn fast",
        "defFr": "Je comprends vite les choses nouvelles."
      }
    ],
    "extension": {
      "line": "Bien que les machines soient différentes, mon expérience reste utile et je m'adapte vite.",
      "question": "Pourquoi l'expérience d'Adam reste utile malgré des machines différentes ?",
      "answerHint": {
        "darija": "Hit lkhedma bhal bhal, ghir l'outil tbdel.",
        "english": "Because the work is the same, only the tool changed.",
        "francais": "Parce que le travail est le même, seul l'outil change."
      }
    },
    "level": "A2"
  },
  {
    "id": "etudiant-polyvalent-temps-partiel",
    "seasonId": "saison-etudiant",
    "n": 7,
    "titleFr": "Étudiant polyvalent : temps partiel",
    "titleDarija": "Étudiant polyvalent: temps partiel",
    "titleEn": "Versatile student: part-time work",
    "emoji": "🎓",
    "scene": {
      "darija": "Adam étudiant informatique kay9alleb 3la temps partiel polyvalent.",
      "english": "Adam, IT student, looks for versatile part-time work.",
      "francais": "Adam, étudiant en informatique, cherche un temps partiel polyvalent."
    },
    "paragraphs": [
      "Adam est étudiant en informatique. Le matin, il va en cours ; l'après-midi, il cherche un travail à temps partiel. Avant, au Maroc, il a fait plusieurs métiers : vendeur, livreur, plongeur, équipier de nuit.",
      "Aujourd'hui, une agence l'appelle. Adam explique calmement : il est polyvalent, il passe d'une tâche à l'autre, il suit les consignes et il reste calme quand le rythme est rapide, même en équipe.",
      "La recruteuse demande ses disponibilités. Adam répond : semaine, week-end, soir et nuit, compatible avec ses études. Il est disponible immédiatement et il peut commencer demain, sans problème.",
      "Le soir, l'agence rappelle : une mission commence samedi. Adam sourit et il prépare ses affaires. Demain, il ira en cours le matin, puis il travaillera le soir. Études et travail : il avance, pas à pas. Hier, Adam a appris vite et il a dit calmement : montrez-moi une fois, j'apprends vite, je veux apprendre et bien travailler en équipe, comme quand il travaillait le soir."
    ],
    "dialogue": [
      {
        "speaker": "Recruteuse",
        "formal": "Bonjour, vous cherchez quoi exactement ?",
        "oral": "Bonjour, vous cherchez quoi exactement , oui.",
        "darija": "Salam, chno kat9alleb b dabt?",
        "english": "Hello, what exactly are you looking for?",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Je cherche un temps partiel polyvalent.",
        "oral": "J'cherche un temps partiel polyvalent.",
        "darija": "Kan9alleb 3la temps partiel polyvalent.",
        "english": "I'm looking for versatile part-time work.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Recruteuse",
        "formal": "Votre expérience ?",
        "oral": "Votre expérience, alors ?",
        "darija": "Chno expérience dyalek?",
        "english": "Your experience?",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Pâtisserie, livraison, plonge et hôtel de nuit.",
        "oral": "Pâtisserie, livraison, plonge, hôtel de nuit.",
        "darija": "Pâtisserie, livraison, la plonge w hôtel b lil.",
        "english": "Pastry, delivery, dishwashing and hotel nights.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Recruteuse",
        "formal": "Disponible quand ?",
        "oral": "Disponible quand, vous ?",
        "darija": "Imta disponible?",
        "english": "Available when?",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      },
      {
        "speaker": "Adam",
        "formal": "Immédiatement, semaine, week-end, soir et nuit.",
        "oral": "Tout de suite : semaine, week-end, soir, nuit.",
        "darija": "Daba, semaine, week-end, l3chiya w lil.",
        "english": "Immediately, weekdays, weekends, evenings, nights.",
        "register": {
          "darija": "Vous m3a chef/client: poli.",
          "english": "Vous with boss/customer: polite.",
          "francais": "Vous avec le chef ou le client : poli."
        }
      }
    ],
    "decisions": [
      {
        "promptFr": "La machine / l'outil est nouveau. Que dit Adam ?",
        "prompt": {
          "darija": "L'outil jdid. Chno ygoul Adam?",
          "english": "The tool is new. What does Adam say?",
          "francais": "L'outil est nouveau. Que dit Adam ?"
        },
        "options": [
          {
            "text": "Je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
            "outcome": {
              "darija": "Sari7 w motivé: chef kay3awno.",
              "english": "Honest and motivated: the boss helps him.",
              "francais": "Honnête et motivé : le chef l'aide."
            },
            "good": true
          },
          {
            "text": "Oui oui, je connais tout.",
            "outcome": {
              "darija": "Ghadi yghlat w ykhaff ygoul.",
              "english": "He will make mistakes and be afraid to say.",
              "francais": "Il va se tromper et avoir peur de le dire."
            }
          }
        ]
      },
      {
        "promptFr": "Le rythme devient rapide. Que fait Adam ?",
        "prompt": {
          "darija": "Rythme wlla sri3. Chno ydir Adam?",
          "english": "The pace gets fast. What does Adam do?",
          "francais": "Le rythme devient rapide. Que fait Adam ?"
        },
        "options": [
          {
            "text": "Il reste calme et il suit les consignes.",
            "outcome": {
              "darija": "Khedma mzyana, bla stress.",
              "english": "Good work, no stress.",
              "francais": "Bon travail, sans stress."
            },
            "good": true
          },
          {
            "text": "Il panique et il part.",
            "outcome": {
              "darija": "Chef ma ghadi y3awed y3ayyet lih.",
              "english": "The boss won't call him again.",
              "francais": "Le chef ne le rappellera pas."
            }
          }
        ]
      }
    ],
    "roleplay": {
      "npc": "Recruteuse",
      "npcLine": "Présentez-vous en trente secondes.",
      "prompt": {
        "darija": "Qaddem rassek: étudiant, expérience, disponible, motivé.",
        "english": "Introduce yourself: student, experience, available, motivated.",
        "francais": "Présente-toi : étudiant, expérience, disponible, motivé."
      },
      "keywordGroups": [
        [
          "étudiant"
        ],
        [
          "expérience",
          "travaillé",
          "polyvalent"
        ],
        [
          "disponible"
        ],
        [
          "motivé"
        ]
      ],
      "tenseMarkers": [],
      "polite": "either",
      "modelFormal": "Je suis étudiant en informatique. J'ai de l'expérience, je suis polyvalent, disponible immédiatement et motivé.",
      "modelOral": "J'suis étudiant en informatique. J'ai de l'expérience, j'suis polyvalent, dispo tout de suite et motivé.",
      "correction": {
        "darija": "Joumal 9sar w sari7in: chno kent katdir, chno ba9i ma kat3rafch, warrini marra.",
        "english": "Short honest lines: what you did, what you don't know yet, show me once.",
        "francais": "Phrases courtes et honnêtes : ce que tu faisais, ce que tu ne connais pas encore, montrez-moi une fois."
      }
    },
    "questions": [
      {
        "q": "Adam a de l'expérience ?",
        "options": [
          "Oui, dans plusieurs métiers",
          "Non, jamais travaillé",
          "Seulement à l'école"
        ],
        "answer": 0,
        "whyDarija": "Adam 3endo expérience f bzaf dyal métiers.",
        "whyEn": "Adam has experience in several jobs."
      },
      {
        "q": "Que dit Adam devant un outil nouveau ?",
        "options": [
          "Je connais tout",
          "Montrez-moi une fois, j'apprends vite",
          "Je pars"
        ],
        "answer": 1,
        "whyDarija": "Kaygoul sara7a w kaytleb ywarrriwh marra.",
        "whyEn": "He is honest and asks to be shown once."
      },
      {
        "q": "Adam est disponible quand ?",
        "options": [
          "Dans un mois",
          "Jamais le week-end",
          "Immédiatement, semaine et week-end"
        ],
        "answer": 2,
        "whyDarija": "Disponible daba, semaine w week-end.",
        "whyEn": "Available now, weekdays and weekends."
      },
      {
        "q": "Ses qualités ?",
        "options": [
          "Motivé, sérieux, ponctuel",
          "Toujours en retard",
          "Il n'aime pas l'équipe"
        ],
        "answer": 0,
        "whyDarija": "Motivé, sérieux, ponctuel w hani f équipe.",
        "whyEn": "Motivated, serious, punctual, calm in a team."
      }
    ],
    "keyPhrases": [
      {
        "fr": "Je suis étudiant en informatique.",
        "oral": "J'suis étudiant en informatique.",
        "darija": "Ana étudiant f informatique.",
        "english": "I am an IT student."
      },
      {
        "fr": "Je cherche un temps partiel polyvalent.",
        "oral": "J'cherche un temps partiel polyvalent.",
        "darija": "Kan9alleb 3la temps partiel polyvalent.",
        "english": "I'm looking for versatile part-time work."
      },
      {
        "fr": "Je passe d'une tâche à l'autre facilement.",
        "oral": "J'passe d'une tâche à l'autre facilement.",
        "darija": "Kandouz mn tâche l tâche b souhoula.",
        "english": "I move from task to task easily."
      },
      {
        "fr": "Je suis les consignes et je reste calme.",
        "oral": "J'suis les consignes et j'reste calme.",
        "darija": "Kantba3 les consignes w kanb9a hani.",
        "english": "I follow instructions and stay calm."
      },
      {
        "fr": "Je suis disponible immédiatement.",
        "oral": "J'suis dispo tout de suite.",
        "darija": "Ana disponible daba.",
        "english": "I am available immediately."
      },
      {
        "fr": "Montrez-moi une fois, j'apprends vite.",
        "oral": "Montre-moi une fois, j'apprends vite, promis.",
        "darija": "Ne9der nbda ghadda.",
        "english": "I can start tomorrow."
      }
    ],
    "vocab": [
      {
        "fr": "polyvalent",
        "darija": "polyvalent",
        "english": "versatile",
        "defFr": "Qui peut faire plusieurs travaux.",
        "pos": "adjectif"
      },
      {
        "fr": "le temps partiel",
        "darija": "temps partiel",
        "english": "part-time",
        "defFr": "Travailler quelques heures.",
        "pos": "nom"
      },
      {
        "fr": "disponible",
        "darija": "disponible / libre",
        "english": "available",
        "defFr": "Libre pour travailler.",
        "pos": "adjectif"
      },
      {
        "fr": "les horaires décalés",
        "darija": "horaires décalés",
        "english": "split hours",
        "defFr": "Tôt, tard ou la nuit.",
        "pos": "nom"
      },
      {
        "fr": "ponctuel",
        "darija": "ponctuel / f lwa9t",
        "english": "punctual",
        "defFr": "Toujours à l'heure.",
        "pos": "adjectif"
      },
      {
        "fr": "motivé",
        "darija": "motivé",
        "english": "motivated",
        "defFr": "Qui veut vraiment travailler.",
        "pos": "adjectif"
      },
      {
        "fr": "une tâche",
        "darija": "tâche",
        "english": "task",
        "defFr": "Un petit travail à faire.",
        "pos": "nom"
      },
      {
        "fr": "les consignes",
        "darija": "les consignes",
        "english": "instructions",
        "defFr": "Ce que le chef dit de faire.",
        "pos": "nom"
      },
      {
        "fr": "en équipe",
        "darija": "f équipe",
        "english": "in a team",
        "defFr": "Avec les collègues.",
        "pos": "expression"
      },
      {
        "fr": "les études",
        "darija": "9raya / études",
        "english": "studies",
        "defFr": "Les cours à l'université.",
        "pos": "nom"
      }
    ],
    "grammar": {
      "title": "Dire son expérience : imparfait + je veux apprendre",
      "note": {
        "darija": "Imparfait l expérience: je vendais, je livrais, je lavais. Men be3d: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "english": "Imparfait for experience: je vendais, je livrais, je lavais. Then: je ne connais pas encore, montrez-moi une fois, j'apprends vite.",
        "francais": "Imparfait pour l'expérience, puis la phrase honnête et motivée."
      },
      "linkView": "grammar"
    },
    "tenses": [
      {
        "form": "a appris",
        "tense": "passeCompose",
        "infinitive": "apprendre",
        "person": "il"
      },
      {
        "form": "a dit",
        "tense": "passeCompose",
        "infinitive": "dire",
        "person": "il"
      },
      {
        "form": "a fait",
        "tense": "passeCompose",
        "infinitive": "faire",
        "person": "il"
      },
      {
        "form": "commence",
        "tense": "present",
        "infinitive": "commencer",
        "person": "il"
      },
      {
        "form": "est",
        "tense": "present",
        "infinitive": "être",
        "person": "il"
      },
      {
        "form": "sourit",
        "tense": "present",
        "infinitive": "sourire",
        "person": "il"
      },
      {
        "form": "travaillait",
        "tense": "imparfait",
        "infinitive": "travailler",
        "person": "il"
      },
      {
        "form": "demain",
        "tense": "futurSimple",
        "infinitive": "demain",
        "person": "il"
      },
      {
        "form": "ira",
        "tense": "futurSimple",
        "infinitive": "aller",
        "person": "il"
      },
      {
        "form": "montre",
        "tense": "present",
        "infinitive": "montrer",
        "person": "il"
      }
    ],
    "expressions": [
      {
        "text": "montrez-moi une fois",
        "darija": "Kantba3 les consignes w kanb9a hani.",
        "english": "I follow instructions and stay calm.",
        "defFr": "Phrase honnête et motivée."
      },
      {
        "text": "j'apprends vite",
        "darija": "ghadi nt3allem b zerba",
        "english": "I learn fast",
        "defFr": "Je comprends vite les choses nouvelles."
      }
    ],
    "extension": {
      "line": "Bien que les machines soient différentes, mon expérience reste utile et je m'adapte vite.",
      "question": "Pourquoi l'expérience d'Adam reste utile malgré des machines différentes ?",
      "answerHint": {
        "darija": "Hit lkhedma bhal bhal, ghir l'outil tbdel.",
        "english": "Because the work is the same, only the tool changed.",
        "francais": "Parce que le travail est le même, seul l'outil change."
      }
    },
    "level": "A2"
  }
];
