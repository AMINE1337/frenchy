/* Story seasons C: logistique & livraison + étudiant / vie quotidienne.
   Amine à Paris : entrepôt avec Sophie et Yassine, université et vie quotidienne
   avec Khaoula. A1-A2 narration, dialogue formel vs oral, Darija (Arabizi) help,
   français facile. Reading + speaking practice only. */
import type { Season } from "./seasons-types";

const logistiqueSeason: Season = {
  id: "saison-logistique",
  path: "logistique",
  titleFr: "Logistique & livraison",
  titleDarija: "Logistique w livraison",
  titleEn: "Logistics & delivery",
  emoji: "📦",
  color: "#7c3aed",
  characters: [
    "Amine",
    "Sophie (manager de l'entrepôt)",
    "Yassine (collègue)",
    "Khaoula (cameo)"
  ],
  chapters: [
    {
      id: "logistique-commandes",
      seasonId: "saison-logistique",
      n: 1,
      titleFr: "Préparer les commandes",
      titleDarija: "Nwejed les commandes",
      titleEn: "Preparing orders",
      emoji: "📦",
      scene: {
        darija: "Awel nhar dyal Amine f l'entrepôt: liste, cartons w étiquettes.",
        english: "Amine's first day in the warehouse: list, boxes and labels.",
        francais: "Premier jour d'Amine dans l'entrepôt : une liste, des cartons et des étiquettes."
      },
      paragraphs: [
        "Lundi matin, Amine arrive à l'entrepôt à six heures. Avant, il travaillait dans un restaurant et il ne connaissait pas la logistique. Aujourd'hui, sa manager Sophie lui donne une liste de commandes. « Tu prépares ces cartons, d'accord ? » Amine regarde la liste et il sourit, un peu nerveux.",
        "Amine a pris un grand carton et il a cherché les produits dans les rayons. Il a compté les boîtes une par une : un, deux, trois... Soudain, il a trouvé un jouet qui faisait de la musique tout seul. Toute l'équipe a ri. Yassine, son collègue, a dit : « Bienvenue dans l'entrepôt ! »",
        "Ensuite, Amine a fermé le carton et il a collé l'étiquette avec l'adresse du client. Sophie a vérifié le travail et elle a dit : « C'est propre et rapide. Demain, tu prépareras les commandes tout seul. » Amine était fier. Ce soir, il racontera sa première journée à Khaoula."
      ],
      dialogue: [
        {
          speaker: "Sophie",
          formal: "Bonjour Amine, vous avez la liste des commandes du matin ?",
          oral: "Salut Amine, t'as la liste des commandes de ce matin ?",
          darija: "Salam Amine, 3ndek liste dyal les commandes dyal sbah ?",
          english: "Hello Amine, do you have this morning's order list?",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, je l'ai. Je commence par les petits cartons, c'est bien ?",
          oral: "Ouais, je l'ai. Je commence par les p'tits cartons, ça va ?",
          darija: "Ah, 3ndi. Ghadi nbda b les cartons sghar, mzyan ?",
          english: "Yes, I have it. I'll start with the small boxes, is that OK?",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Sophie",
          formal: "C'est parfait. N'oubliez pas de coller l'étiquette sur chaque carton.",
          oral: "Parfait. Faut pas oublier l'étiquette sur chaque carton, hein.",
          darija: "Parfait. Ma tnsach tlsse9 étiquette 3la kol carton.",
          english: "Perfect. Don't forget to stick the label on each box.",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, je ferai attention. Merci pour votre aide, Sophie.",
          oral: "D'accord, je ferai gaffe. Merci pour ton aide !",
          darija: "D'accord, ghadi ndir bal. Choukran 3la l'aide dyalek, Sophie.",
          english: "OK, I'll be careful. Thank you for your help, Sophie.",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Tu ne trouves pas un produit sur la liste. Qu'est-ce que tu fais ?",
          prompt: {
            darija: "Ma l9itich produit f liste. Chno ghadi tdir ?",
            english: "You can't find a product on the list. What do you do?",
            francais: "Tu ne trouves pas un produit. Qu'est-ce que tu fais ?"
          },
          options: [
            {
              text: "Je demande à Yassine : « Tu sais où est ce produit ? »",
              outcome: {
                darija: "Sewel collègue: ghadi y3awnek b zerba.",
                english: "Ask a colleague: he'll help you fast.",
                francais: "Demander à un collègue, c'est rapide et normal."
              },
              good: true
            },
            {
              text: "Je mets un autre produit dans le carton.",
              outcome: {
                darija: "La ! Client ghadi ytwassel b produit ghalat.",
                english: "No! The client will get the wrong product.",
                francais: "Non ! Le client reçoit un mauvais produit."
              }
            },
            {
              text: "Je ferme le carton sans le produit et je ne dis rien.",
              outcome: {
                darija: "Ghadi ykon problème men be3d. Goulha daba.",
                english: "There will be a problem later. Say it now.",
                francais: "Il y aura un problème après. Dis-le maintenant."
              }
            }
          ]
        },
        {
          promptFr: "Sophie te donne beaucoup de commandes. Tu es fatigué. Qu'est-ce que tu dis ?",
          prompt: {
            darija: "Sophie 3tatak bezzaf dyal commandes w nta 3ayyan. Chno tgoul ?",
            english: "Sophie gives you many orders and you're tired. What do you say?",
            francais: "Sophie te donne beaucoup de commandes et tu es fatigué. Tu dis quoi ?"
          },
          options: [
            {
              text: "« D'accord, je commence tout de suite, et je vous dis si c'est trop. »",
              outcome: {
                darija: "Professionnel w sarih, bla ma tcheki.",
                english: "Professional and honest, without complaining.",
                francais: "Professionnel et honnête, sans te plaindre."
              },
              good: true
            },
            {
              text: "« Non, je ne veux pas travailler. »",
              outcome: {
                darija: "Jawab khayeb m3a manager.",
                english: "A bad answer with a manager.",
                francais: "Une mauvaise réponse avec une manager."
              }
            },
            {
              text: "Tu pars sans rien dire.",
              outcome: {
                darija: "Ma ymkench. Khassek tehder.",
                english: "Not possible. You must speak.",
                francais: "Ce n'est pas possible. Il faut parler."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Sophie",
        npcLine: "Amine, les commandes du matin sont prêtes ?",
        prompt: {
          darija: "Jawb Sophie b vous: goul belli saliti les cartons, lsse9ti les étiquettes, w ghadi tbedda les commandes dyal l'après-midi.",
          english: "Answer Sophie with vous: say you finished the boxes, stuck the labels, and will start the afternoon orders.",
          francais: "Réponds à Sophie avec vous : les cartons sont finis, les étiquettes sont collées, tu commenceras les commandes de l'après-midi."
        },
        keywordGroups: [
          [
            "carton",
            "commande"
          ],
          [
            "etiquette"
          ],
          [
            "fini",
            "termine",
            "pret",
            "fait"
          ],
          [
            "apres-midi",
            "apres midi",
            "ensuite",
            "demain"
          ]
        ],
        tenseMarkers: [
          "ai fini",
          "ai colle",
          "je commencerai",
          "je preparerai"
        ],
        polite: "vous",
        modelFormal: "Oui Sophie, j'ai fini les cartons du matin et j'ai collé les étiquettes. Je commencerai les commandes de l'après-midi.",
        modelOral: "Ouais, c'est fait, étiquettes collées et tout. J'attaque les commandes de l'après-midi.",
        correction: {
          darija: "M3a manager: vous + passé composé (j'ai fini) + futur (je commencerai).",
          english: "With a manager: vous + passé composé (j'ai fini) + future (je commencerai).",
          francais: "Avec une manager : vous, passé composé « j'ai fini », futur « je commencerai »."
        }
      },
      questions: [
        {
          q: "À quelle heure Amine arrive à l'entrepôt ?",
          options: [
            "À six heures",
            "À midi",
            "À neuf heures"
          ],
          answer: 0,
          whyDarija: "L histoire katgoul: \"arrive à l'entrepôt à six heures\".",
          whyEn: "The story says he arrives at six."
        },
        {
          q: "Qu'est-ce qui a fait rire l'équipe ?",
          options: [
            "Un jouet qui faisait de la musique",
            "Un chat dans un carton",
            "Sophie qui chante"
          ],
          answer: 0,
          whyDarija: "Jouet bda kaydir musique bo7do.",
          whyEn: "A toy started playing music by itself."
        },
        {
          q: "Qu'est-ce qu'Amine colle sur le carton ?",
          options: [
            "Une photo",
            "L'étiquette avec l'adresse",
            "Son nom en gros"
          ],
          answer: 1,
          whyDarija: "Lsse9 étiquette b l'adresse dyal client.",
          whyEn: "He sticks the label with the client's address."
        },
        {
          q: "Demain, qu'est-ce qu'Amine fera ?",
          options: [
            "Il préparera les commandes tout seul",
            "Il restera à la maison",
            "Il changera de travail"
          ],
          answer: 0,
          whyDarija: "Sophie galet: \"Demain, tu prépareras les commandes tout seul\".",
          whyEn: "Sophie said tomorrow he'll prepare orders alone."
        }
      ],
      keyPhrases: [
        {
          fr: "J'ai la liste des commandes.",
          oral: "J'ai la liste, c'est bon.",
          darija: "3ndi liste dyal les commandes.",
          english: "I have the order list."
        },
        {
          fr: "Je commence par les petits cartons.",
          oral: "Je commence par les p'tits cartons.",
          darija: "Ghadi nbda b les cartons sghar.",
          english: "I'll start with the small boxes."
        },
        {
          fr: "Où est ce produit, s'il vous plaît ?",
          oral: "Il est où, ce produit ?",
          darija: "Fin kayn had produit, 3afak ?",
          english: "Where is this product, please?"
        },
        {
          fr: "Je colle l'étiquette sur le carton.",
          oral: "Je colle l'étiquette, et voilà.",
          darija: "Kanlsse9 étiquette 3la carton.",
          english: "I stick the label on the box."
        },
        {
          fr: "Le carton est prêt.",
          oral: "C'est prêt !",
          darija: "Carton wajed.",
          english: "The box is ready."
        },
        {
          fr: "Je ferai attention, promis.",
          oral: "Je ferai gaffe, promis.",
          darija: "Ghadi ndir bal, wa3d.",
          english: "I'll be careful, I promise."
        }
      ],
      vocab: [
        {
          fr: "un entrepôt",
          darija: "entrepôt / makhzan kbir",
          english: "a warehouse",
          defFr: "Un grand bâtiment avec beaucoup de produits.",
          pos: "nom"
        },
        {
          fr: "une commande",
          darija: "commande / talab",
          english: "an order",
          defFr: "Les produits qu'un client veut recevoir.",
          pos: "nom"
        },
        {
          fr: "un carton",
          darija: "carton / kartona",
          english: "a cardboard box",
          defFr: "Une boîte en carton pour mettre les produits.",
          pos: "nom"
        },
        {
          fr: "une étiquette",
          darija: "étiquette / war9a b l'adresse",
          english: "a label",
          defFr: "Un petit papier avec l'adresse du client.",
          pos: "nom"
        },
        {
          fr: "un rayon",
          darija: "rayon / reff",
          english: "a shelf / aisle section",
          defFr: "L'endroit où on met les produits dans l'entrepôt.",
          pos: "nom"
        },
        {
          fr: "un produit",
          darija: "produit / montaj",
          english: "a product",
          defFr: "Une chose à vendre ou à envoyer.",
          pos: "nom"
        },
        {
          fr: "préparer",
          darija: "ywejed",
          english: "to prepare",
          defFr: "Mettre les choses prêtes avant le travail.",
          pos: "verbe"
        },
        {
          fr: "coller",
          darija: "ylsse9",
          english: "to stick",
          defFr: "Mettre un papier sur une boîte avec de la colle.",
          pos: "verbe"
        },
        {
          fr: "compter",
          darija: "y7seb",
          english: "to count",
          defFr: "Dire un, deux, trois pour savoir combien.",
          pos: "verbe"
        },
        {
          fr: "nerveux",
          darija: "mtewetter / nerveux",
          english: "nervous",
          defFr: "Un peu stressé avant quelque chose de nouveau.",
          pos: "adjectif"
        },
        {
          fr: "fier",
          darija: "fakhor",
          english: "proud",
          defFr: "Content de son bon travail.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Le futur simple pour demain : je ferai, tu prépareras",
        note: {
          darija: "Demain + futur simple: tu prépareras, je ferai, il racontera. Radical + -ai/-as/-a.",
          english: "Tomorrow + futur simple: tu prépareras, je ferai, il racontera. Stem + -ai/-as/-a.",
          francais: "Demain + futur simple : tu prépareras, je ferai, il racontera."
        },
        linkView: "verbs"
      },
      tenses: [
        {
          form: "arrive",
          tense: "present",
          infinitive: "arriver",
          person: "il"
        },
        {
          form: "donne",
          tense: "present",
          infinitive: "donner",
          person: "elle"
        },
        {
          form: "travaillait",
          tense: "imparfait",
          infinitive: "travailler",
          person: "il"
        },
        {
          form: "connaissait",
          tense: "imparfait",
          infinitive: "connaître",
          person: "il"
        },
        {
          form: "était fier",
          tense: "imparfait",
          infinitive: "être",
          person: "il"
        },
        {
          form: "a pris",
          tense: "passeCompose",
          infinitive: "prendre",
          person: "il"
        },
        {
          form: "a compté",
          tense: "passeCompose",
          infinitive: "compter",
          person: "il"
        },
        {
          form: "a collé",
          tense: "passeCompose",
          infinitive: "coller",
          person: "il"
        },
        {
          form: "prépareras",
          tense: "futurSimple",
          infinitive: "préparer",
          person: "tu"
        },
        {
          form: "racontera",
          tense: "futurSimple",
          infinitive: "raconter",
          person: "il"
        },
        {
          form: "je ferai",
          tense: "futurSimple",
          infinitive: "faire",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "une par une",
          darija: "wa7da b wa7da",
          english: "one by one",
          defFr: "Une chose, puis une autre chose, lentement."
        },
        {
          text: "tout seul",
          darija: "bo7do",
          english: "all alone / by himself",
          defFr: "Sans aide, sans autre personne."
        },
        {
          text: "ferai attention",
          darija: "ghadi ndir bal",
          english: "will be careful",
          defFr: "Je vais regarder bien pour ne pas faire d'erreur."
        }
      ],
      extension: {
        line: "Bien que la première journée ait été fatigante, Amine a apprécié l'ambiance de l'équipe.",
        question: "Pourquoi Amine est content malgré la fatigue ?",
        answerHint: {
          darija: "Hit équipe gentille w khdem mzyan.",
          english: "Because the team is kind and he worked well.",
          francais: "Parce que l'équipe est gentille et il a bien travaillé."
        }
      }
    },
    {
      id: "logistique-stock-inventaire",
      seasonId: "saison-logistique",
      n: 2,
      titleFr: "Stock et inventaire",
      titleDarija: "Stock w inventaire",
      titleEn: "Stock and inventory",
      emoji: "🧮",
      scene: {
        darija: "Amine w Yassine kay7esbou stock, w kayl9aw problème dyal bouteilles.",
        english: "Amine and Yassine count the stock and find a bottle problem.",
        francais: "Amine et Yassine comptent le stock et trouvent un problème de bouteilles."
      },
      paragraphs: [
        "Mercredi, Sophie demande à Amine et Yassine de faire l'inventaire du stock. Avant, Amine comptait seulement les assiettes au restaurant. Maintenant, il compte des centaines de boîtes. Yassine explique : « On compte lentement, sinon on recommence tout. » Amine prend un stylo et une grande feuille.",
        "Après une heure, Amine a compté trois fois le même rayon. Il a trouvé un problème : il manque dix bouteilles d'eau. « C'est une rupture de stock ? » il demande. Yassine regarde l'ordinateur et il répond : « Non, les bouteilles sont dans l'autre allée, derrière les cartons. »",
        "Amine a ri de son erreur et il a corrigé la feuille. Sophie a lu le rapport et elle a dit : « Vous avez bien travaillé. Demain, nous commanderons plus de bouteilles. » Le soir, Amine était fatigué, mais il comprenait mieux le stock. Il écrira les nouveaux mots dans son cahier."
      ],
      dialogue: [
        {
          speaker: "Yassine",
          formal: "Tu as compté les bouteilles dans cette allée ?",
          oral: "T'as compté les bouteilles dans cette allée ou pas ?",
          darija: "7sebti les bouteilles f had l'allée ?",
          english: "Did you count the bottles in this aisle?",
          register: {
            darija: "M3a collègue Yassine: tu, contractions, naturel. M3a manager: vous.",
            english: "With colleague Yassine: tu, contractions, natural. With the manager: vous.",
            francais: "Avec le collègue Yassine : tu et contractions, c'est naturel. Avec la manager : vous."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, mais il manque dix bouteilles, je crois.",
          oral: "Ouais, mais y'a dix bouteilles qui manquent, je crois.",
          darija: "Ah, walakin na9sin 3echra dyal bouteilles, kanfekker.",
          english: "Yes, but ten bottles are missing, I think.",
          register: {
            darija: "M3a collègue Yassine: tu, contractions, naturel. M3a manager: vous.",
            english: "With colleague Yassine: tu, contractions, natural. With the manager: vous.",
            francais: "Avec le collègue Yassine : tu et contractions, c'est naturel. Avec la manager : vous."
          }
        },
        {
          speaker: "Yassine",
          formal: "Ne t'inquiète pas, elles sont sûrement derrière les grands cartons.",
          oral: "T'inquiète, elles sont sûrement derrière les gros cartons.",
          darija: "Ma tkhafch, ghadi ykounou mora les cartons lkbar.",
          english: "Don't worry, they're probably behind the big boxes.",
          register: {
            darija: "M3a collègue Yassine: tu, contractions, naturel. M3a manager: vous.",
            english: "With colleague Yassine: tu, contractions, natural. With the manager: vous.",
            francais: "Avec le collègue Yassine : tu et contractions, c'est naturel. Avec la manager : vous."
          }
        },
        {
          speaker: "Amine",
          formal: "Ah oui, je les vois ! Je corrigerai la feuille tout de suite.",
          oral: "Ah ouais, je les vois ! Je corrige la feuille tout de suite.",
          darija: "Ah ah, kanchoufhom ! Ghadi nsalla7 lwar9a daba.",
          english: "Oh yes, I see them! I'll correct the sheet right away.",
          register: {
            darija: "M3a collègue Yassine: tu, contractions, naturel. M3a manager: vous.",
            english: "With colleague Yassine: tu, contractions, natural. With the manager: vous.",
            francais: "Avec le collègue Yassine : tu et contractions, c'est naturel. Avec la manager : vous."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Il manque des produits dans ton comptage. Qu'est-ce que tu fais d'abord ?",
          prompt: {
            darija: "Na9sin produits f l7isab dyalek. Chno tdir awel ?",
            english: "Products are missing in your count. What do you do first?",
            francais: "Il manque des produits. Tu fais quoi d'abord ?"
          },
          options: [
            {
              text: "Je recompte lentement et je cherche dans l'allée d'à côté.",
              outcome: {
                darija: "T3awed l7isab w t9elleb: souvent produit kayn f blasa khra.",
                english: "Recount and look: the product is often somewhere else.",
                francais: "Recompte et cherche : le produit est souvent ailleurs."
              },
              good: true
            },
            {
              text: "J'écris un faux nombre sur la feuille.",
              outcome: {
                darija: "La ! Rapport ghalat = problème kbir.",
                english: "No! A wrong report = a big problem.",
                francais: "Non ! Un rapport faux, c'est un gros problème."
              }
            },
            {
              text: "Je dis que c'est la faute de Yassine.",
              outcome: {
                darija: "Ma telss9ch lkhata2 f sahbek bla dalil.",
                english: "Don't blame your colleague without proof.",
                francais: "Ne accuse pas ton collègue sans preuve."
              }
            }
          ]
        },
        {
          promptFr: "Sophie demande : « Le stock est correct ? » Tu n'es pas sûr. Tu réponds quoi ?",
          prompt: {
            darija: "Sophie katsowel wach stock s7i7, w nta machi mt2akked. Chno tjawb ?",
            english: "Sophie asks if the stock is correct and you're not sure. What do you say?",
            francais: "Sophie demande si le stock est correct. Tu n'es pas sûr. Tu réponds quoi ?"
          },
          options: [
            {
              text: "« Je vérifie encore une fois et je vous dis dans cinq minutes. »",
              outcome: {
                darija: "Sarih w professionnel.",
                english: "Honest and professional.",
                francais: "Honnête et professionnel."
              },
              good: true
            },
            {
              text: "« Oui oui, tout est parfait », sans vérifier.",
              outcome: {
                darija: "Khatar: ila ghalat, nta mas2oul.",
                english: "Risky: if it's wrong, you're responsible.",
                francais: "Dangereux : si c'est faux, tu es responsable."
              }
            },
            {
              text: "Tu ne réponds pas et tu regardes le sol.",
              outcome: {
                darija: "Khassek tjawb, hata ila ma 3reftich.",
                english: "You must answer, even if you don't know.",
                francais: "Il faut répondre, même si tu ne sais pas."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Sophie",
        npcLine: "Alors Amine, l'inventaire est terminé ?",
        prompt: {
          darija: "Goul l Sophie b vous: saliti l'inventaire, kanou bouteilles na9sin walakin l9itihom, w ghadi tsalla7 rapport.",
          english: "Tell Sophie with vous: you finished the inventory, bottles were missing but you found them, and you'll correct the report.",
          francais: "Dis à Sophie avec vous : l'inventaire est fini, des bouteilles manquaient mais tu les as trouvées, tu corrigeras le rapport."
        },
        keywordGroups: [
          [
            "inventaire",
            "stock"
          ],
          [
            "bouteille"
          ],
          [
            "trouve",
            "manque",
            "manquait"
          ],
          [
            "rapport",
            "feuille",
            "corrige"
          ]
        ],
        tenseMarkers: [
          "ai fini",
          "ai trouve",
          "je corrigerai",
          "il manquait"
        ],
        polite: "vous",
        modelFormal: "Oui, j'ai fini l'inventaire. Il manquait dix bouteilles, mais je les ai trouvées dans l'autre allée. Je corrigerai le rapport.",
        modelOral: "Ouais, c'est fini. Y'avait dix bouteilles en moins, mais je les ai trouvées. Je corrige le rapport.",
        correction: {
          darija: "Passé composé l dakchi li tsala (j'ai fini, j'ai trouvé), futur l dakchi jay (je corrigerai).",
          english: "Passé composé for finished things, future for what's next.",
          francais: "Passé composé pour ce qui est fini, futur pour la suite."
        }
      },
      questions: [
        {
          q: "Qu'est-ce que Sophie demande mercredi ?",
          options: [
            "Faire l'inventaire du stock",
            "Laver le camion",
            "Préparer le café"
          ],
          answer: 0,
          whyDarija: "Talbet inventaire dyal stock.",
          whyEn: "She asked for a stock inventory."
        },
        {
          q: "Combien de bouteilles manquent au début ?",
          options: [
            "Deux",
            "Dix",
            "Cent"
          ],
          answer: 1,
          whyDarija: "\"Il manque dix bouteilles d'eau\".",
          whyEn: "\"Il manque dix bouteilles d'eau\"."
        },
        {
          q: "Où sont les bouteilles en fait ?",
          options: [
            "Chez le client",
            "Dans l'autre allée, derrière les cartons",
            "Dans le camion"
          ],
          answer: 1,
          whyDarija: "Kanou f allée khra, mora cartons.",
          whyEn: "They were in the other aisle, behind boxes."
        },
        {
          q: "Qu'est-ce qu'ils commanderont demain ?",
          options: [
            "Plus de bouteilles",
            "Des pizzas",
            "Un nouveau camion"
          ],
          answer: 0,
          whyDarija: "\"Nous commanderons plus de bouteilles\".",
          whyEn: "\"Nous commanderons plus de bouteilles\"."
        }
      ],
      keyPhrases: [
        {
          fr: "Il manque dix bouteilles.",
          oral: "Y'a dix bouteilles qui manquent.",
          darija: "Na9sin 3echra dyal bouteilles.",
          english: "Ten bottles are missing."
        },
        {
          fr: "C'est une rupture de stock ?",
          oral: "C'est en rupture ou quoi ?",
          darija: "Wach salat stock ?",
          english: "Is it out of stock?"
        },
        {
          fr: "Je recompte lentement.",
          oral: "Je recompte doucement.",
          darija: "Ghadi n3awed l7isab b chwiya.",
          english: "I'll recount slowly."
        },
        {
          fr: "Elles sont dans l'autre allée.",
          oral: "Elles sont dans l'allée d'à côté.",
          darija: "Kaynin f l'allée lakhor.",
          english: "They're in the other aisle."
        },
        {
          fr: "Je corrigerai la feuille tout de suite.",
          oral: "Je corrige ça tout de suite.",
          darija: "Ghadi nsalla7 lwar9a daba.",
          english: "I'll correct the sheet right away."
        },
        {
          fr: "Le stock est correct maintenant.",
          oral: "C'est bon, le stock est OK.",
          darija: "Stock s7i7 daba.",
          english: "The stock is correct now."
        }
      ],
      vocab: [
        {
          fr: "le stock",
          darija: "stock / sl3a li kayn",
          english: "stock",
          defFr: "Tous les produits dans l'entrepôt.",
          pos: "nom"
        },
        {
          fr: "un inventaire",
          darija: "inventaire / jerd",
          english: "an inventory",
          defFr: "Compter tous les produits pour vérifier.",
          pos: "nom"
        },
        {
          fr: "une allée",
          darija: "allée / mmer bin rayons",
          english: "an aisle",
          defFr: "Le chemin entre les rayons.",
          pos: "nom"
        },
        {
          fr: "une bouteille",
          darija: "bouteille / 9ar3a",
          english: "a bottle",
          defFr: "Pour l'eau ou les boissons.",
          pos: "nom"
        },
        {
          fr: "une erreur",
          darija: "erreur / ghalta",
          english: "a mistake",
          defFr: "Quand quelque chose n'est pas correct.",
          pos: "nom"
        },
        {
          fr: "un rapport",
          darija: "rapport / ta9rir",
          english: "a report",
          defFr: "Un papier qui explique le travail fait.",
          pos: "nom"
        },
        {
          fr: "manquer",
          darija: "yna9es / ykoun na9es",
          english: "to be missing",
          defFr: "Il manque = ce n'est pas là.",
          pos: "verbe"
        },
        {
          fr: "corriger",
          darija: "ysalla7",
          english: "to correct",
          defFr: "Changer une erreur pour faire juste.",
          pos: "verbe"
        },
        {
          fr: "commander",
          darija: "ycommandi / ytleb",
          english: "to order",
          defFr: "Demander plus de produits.",
          pos: "verbe"
        },
        {
          fr: "lentement",
          darija: "b chwiya",
          english: "slowly",
          defFr: "Pas vite, doucement.",
          pos: "adverbe"
        },
        {
          fr: "fatigué",
          darija: "3ayyan",
          english: "tired",
          defFr: "Quand le corps veut se reposer.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Il manque + nombre : il manque dix bouteilles",
        note: {
          darija: "'Il manque' ma kaytbdelch: il manque une bouteille / dix bouteilles. Zid nombre men be3d.",
          english: "'Il manque' doesn't change: il manque une bouteille / dix bouteilles. Add the number after.",
          francais: "« Il manque » ne change pas : il manque une bouteille, il manque dix bouteilles."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "demande",
          tense: "present",
          infinitive: "demander",
          person: "elle"
        },
        {
          form: "compte",
          tense: "present",
          infinitive: "compter",
          person: "il"
        },
        {
          form: "comptait",
          tense: "imparfait",
          infinitive: "compter",
          person: "il"
        },
        {
          form: "était fatigué",
          tense: "imparfait",
          infinitive: "être",
          person: "il"
        },
        {
          form: "comprenait",
          tense: "imparfait",
          infinitive: "comprendre",
          person: "il"
        },
        {
          form: "a compté",
          tense: "passeCompose",
          infinitive: "compter",
          person: "il"
        },
        {
          form: "a corrigé",
          tense: "passeCompose",
          infinitive: "corriger",
          person: "il"
        },
        {
          form: "avez bien travaillé",
          tense: "passeCompose",
          infinitive: "travailler",
          person: "vous"
        },
        {
          form: "commanderons",
          tense: "futurSimple",
          infinitive: "commander",
          person: "nous"
        },
        {
          form: "écrira",
          tense: "futurSimple",
          infinitive: "écrire",
          person: "il"
        },
        {
          form: "Je corrigerai",
          tense: "futurSimple",
          infinitive: "corriger",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "il manque",
          darija: "na9es",
          english: "there is/are missing",
          defFr: "Une chose n'est pas là."
        },
        {
          text: "rupture de stock",
          darija: "salat stock",
          english: "out of stock",
          defFr: "Il n'y a plus de ce produit."
        },
        {
          text: "tout de suite",
          darija: "daba daba",
          english: "right away",
          defFr: "Maintenant, sans attendre."
        }
      ],
      extension: {
        line: "Si l'inventaire avait été fait plus tôt, l'équipe aurait évité cette confusion.",
        question: "Qu'est-ce que l'équipe aurait évité ?",
        answerHint: {
          darija: "L confusion dyal bouteilles li na9sin.",
          english: "The confusion about the missing bottles.",
          francais: "La confusion avec les bouteilles manquantes."
        }
      }
    },
    {
      id: "logistique-scanner-colis",
      seasonId: "saison-logistique",
      n: 3,
      titleFr: "Scanner et colis",
      titleDarija: "Scanner w les colis",
      titleEn: "Scanner and parcels",
      emoji: "🔫",
      scene: {
        darija: "Amine kayt3allem scanner, w kayl9a colis fragile w t9il bezzaf.",
        english: "Amine learns the scanner and finds a fragile, very heavy parcel.",
        francais: "Amine apprend le scanner et trouve un colis fragile et très lourd."
      },
      paragraphs: [
        "Vendredi, Amine apprend à utiliser le scanner. Avant, il pensait que c'était facile, comme au supermarché. Mais le scanner parle avec des bips et des lumières rouges. Yassine montre le code-barres sur chaque colis : « Tu scannes, tu écoutes le bip, et c'est bon. »",
        "Amine a scanné vingt colis sans problème. Puis il a pris un colis très lourd, avec le mot « fragile » en rouge. Il a appelé Yassine : « Tu peux m'aider ? Ce colis pèse une tonne ! » En fait, c'étaient seulement des livres, mais beaucoup de livres.",
        "Yassine a soulevé le colis avec Amine et ils l'ont mis sur le chariot. Sophie a dit : « Pour les colis fragiles, vous mettrez toujours cette étiquette rouge. » Amine a noté la règle. Demain, il scannera plus vite, et il portera les colis lourds avec un collègue, jamais tout seul."
      ],
      dialogue: [
        {
          speaker: "Sophie",
          formal: "Amine, vous avez scanné tous les colis de cette palette ?",
          oral: "Amine, t'as scanné tous les colis de la palette ?",
          darija: "Amine, scanniti ga3 les colis dyal had palette ?",
          english: "Amine, have you scanned all the parcels on this pallet?",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Amine",
          formal: "Presque, il reste un colis fragile et très lourd.",
          oral: "Presque, y reste un colis fragile, super lourd en plus.",
          darija: "9rib, ba9i colis fragile w t9il bezzaf.",
          english: "Almost, there's one fragile and very heavy parcel left.",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Sophie",
          formal: "Appelez Yassine, vous ne devez pas le porter tout seul.",
          oral: "Appelle Yassine, faut pas porter ça tout seul.",
          darija: "3eyyet l Yassine, ma khassekch thezzo bo7dek.",
          english: "Call Yassine, you must not carry it alone.",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, je l'appelle. Nous le mettrons sur le chariot ensemble.",
          oral: "OK, je l'appelle. On le met sur le chariot à deux.",
          darija: "D'accord, ghadi n3eyyet lih. Ghadi n7ettouh 3la chariot bjuj.",
          english: "OK, I'll call him. We'll put it on the trolley together.",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Un colis est très lourd. Qu'est-ce que tu fais ?",
          prompt: {
            darija: "Colis t9il bezzaf. Chno tdir ?",
            english: "A parcel is very heavy. What do you do?",
            francais: "Un colis est très lourd. Tu fais quoi ?"
          },
          options: [
            {
              text: "J'appelle un collègue : « Tu peux m'aider, s'il te plaît ? »",
              outcome: {
                darija: "S7i7: sécurité awlan, ma thezch t9il bo7dek.",
                english: "Right: safety first, don't lift heavy alone.",
                francais: "Correct : la sécurité d'abord, jamais lourd tout seul."
              },
              good: true
            },
            {
              text: "Je le porte tout seul pour aller vite.",
              outcome: {
                darija: "Khatar 3la dahrek. Zerba ma teswa walo.",
                english: "Dangerous for your back. Speed isn't worth it.",
                francais: "Dangereux pour ton dos. La vitesse ne vaut pas ça."
              }
            },
            {
              text: "Je pousse le colis avec les pieds.",
              outcome: {
                darija: "Ghadi tkesser produit, w dahrek ghadi yderrek.",
                english: "You'll break the product and hurt yourself.",
                francais: "Tu vas casser le produit et te faire mal."
              }
            }
          ]
        },
        {
          promptFr: "Le scanner ne marche pas sur un code-barres. Tu fais quoi ?",
          prompt: {
            darija: "Scanner ma khdamch 3la code-barres. Chno tdir ?",
            english: "The scanner doesn't read a barcode. What do you do?",
            francais: "Le scanner ne marche pas sur un code-barres. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je nettoie le code-barres et je réessaie lentement.",
              outcome: {
                darija: "Awel hel sahal w kaykhdem souvent.",
                english: "The first easy fix, and it often works.",
                francais: "La première solution simple, elle marche souvent."
              },
              good: true
            },
            {
              text: "Je jette le colis dans un coin.",
              outcome: {
                darija: "La, colis dyal client, khas ytscanna.",
                english: "No, it's a client's parcel, it must be scanned.",
                francais: "Non, c'est le colis d'un client, il doit être scanné."
              }
            },
            {
              text: "Je tape le scanner contre le mur.",
              outcome: {
                darija: "Ghadi tkesser scanner, machi hel.",
                english: "You'll break the scanner, not a solution.",
                francais: "Tu vas casser le scanner, ce n'est pas une solution."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Yassine",
        npcLine: "Ça va, Amine ? Tu as besoin d'aide avec ce colis ?",
        prompt: {
          darija: "Jawb Yassine b tu: goul belli colis fragile w t9il, scannitih, w bghiti t3awnou thezouh l chariot.",
          english: "Answer Yassine with tu: the parcel is fragile and heavy, you scanned it, and you want help lifting it onto the trolley.",
          francais: "Réponds à Yassine avec tu : le colis est fragile et lourd, tu l'as scanné, tu veux de l'aide pour le chariot."
        },
        keywordGroups: [
          [
            "fragile"
          ],
          [
            "lourd",
            "pese",
            "tonne"
          ],
          [
            "scanne",
            "scanner"
          ],
          [
            "aide",
            "aider",
            "chariot"
          ]
        ],
        tenseMarkers: [
          "ai scanne",
          "tu peux",
          "on le mettra",
          "demain"
        ],
        polite: "tu",
        modelFormal: "Oui, tu peux m'aider ? Ce colis est fragile et très lourd. Je l'ai scanné, on le mettra sur le chariot ensemble.",
        modelOral: "Ouais, tu peux m'aider ? C'est fragile et super lourd. Je l'ai scanné, on le met sur le chariot à deux.",
        correction: {
          darija: "M3a collègue: tu + 'tu peux m'aider ?' hiya phrase sahla w polie.",
          english: "With a colleague: tu + 'tu peux m'aider ?' is simple and polite.",
          francais: "Avec un collègue : tu, et « tu peux m'aider ? » c'est simple et poli."
        }
      },
      questions: [
        {
          q: "Qu'est-ce qu'Amine apprend vendredi ?",
          options: [
            "À utiliser le scanner",
            "À conduire le camion",
            "À faire du café"
          ],
          answer: 0,
          whyDarija: "\"Amine apprend à utiliser le scanner\".",
          whyEn: "\"Amine apprend à utiliser le scanner\"."
        },
        {
          q: "Combien de colis Amine a scannés sans problème ?",
          options: [
            "Cinq",
            "Vingt",
            "Cent"
          ],
          answer: 1,
          whyDarija: "\"Il a scanné vingt colis sans problème\".",
          whyEn: "\"Il a scanné vingt colis sans problème\"."
        },
        {
          q: "Qu'est-ce qu'il y a dans le colis lourd ?",
          options: [
            "Des bouteilles",
            "Beaucoup de livres",
            "Un vélo"
          ],
          answer: 1,
          whyDarija: "Kanou ghir ktoba, walakin bezzaf.",
          whyEn: "Just books, but lots of them."
        },
        {
          q: "Où mettent-ils le colis lourd ?",
          options: [
            "Sur le chariot",
            "Dans la voiture de Sophie",
            "Sur le toit"
          ],
          answer: 0,
          whyDarija: "\"Ils l'ont mis sur le chariot\".",
          whyEn: "\"Ils l'ont mis sur le chariot\"."
        }
      ],
      keyPhrases: [
        {
          fr: "Tu peux m'aider, s'il te plaît ?",
          oral: "Tu peux m'aider stp ?",
          darija: "T9der t3awenni, 3afak ?",
          english: "Can you help me, please?"
        },
        {
          fr: "Ce colis est fragile et très lourd.",
          oral: "C'est fragile et super lourd.",
          darija: "Had colis fragile w t9il bezzaf.",
          english: "This parcel is fragile and very heavy."
        },
        {
          fr: "Je scanne le code-barres.",
          oral: "Je scanne, bip, c'est bon.",
          darija: "Kanscanni code-barres.",
          english: "I scan the barcode."
        },
        {
          fr: "Il reste un colis.",
          oral: "Y reste un colis.",
          darija: "Ba9i colis wa7ed.",
          english: "There's one parcel left."
        },
        {
          fr: "On le met sur le chariot ensemble.",
          oral: "On le met sur le chariot à deux.",
          darija: "Ghadi n7ettouh 3la chariot bjuj.",
          english: "We'll put it on the trolley together."
        },
        {
          fr: "Le scanner ne marche pas.",
          oral: "Le scanner marche pas.",
          darija: "Scanner ma khdamch.",
          english: "The scanner isn't working."
        }
      ],
      vocab: [
        {
          fr: "un colis",
          darija: "colis / tard",
          english: "a parcel",
          defFr: "Un carton qu'on envoie à un client.",
          pos: "nom"
        },
        {
          fr: "un scanner",
          darija: "scanner",
          english: "a scanner",
          defFr: "Une machine qui lit le code-barres avec un bip.",
          pos: "nom"
        },
        {
          fr: "un code-barres",
          darija: "code-barres",
          english: "a barcode",
          defFr: "Les lignes noires sur un produit.",
          pos: "nom"
        },
        {
          fr: "une palette",
          darija: "palette",
          english: "a pallet",
          defFr: "Le bois sous beaucoup de colis.",
          pos: "nom"
        },
        {
          fr: "un chariot",
          darija: "chariot / 3araba",
          english: "a trolley",
          defFr: "Pour porter les colis lourds sans se faire mal.",
          pos: "nom"
        },
        {
          fr: "une règle",
          darija: "règle / 9a3ida",
          english: "a rule",
          defFr: "Ce qu'on doit faire toujours.",
          pos: "nom"
        },
        {
          fr: "scanner",
          darija: "yscanni",
          english: "to scan",
          defFr: "Passer le scanner sur le code-barres.",
          pos: "verbe"
        },
        {
          fr: "soulever",
          darija: "yhezz",
          english: "to lift",
          defFr: "Prendre une chose lourde vers le haut.",
          pos: "verbe"
        },
        {
          fr: "peser",
          darija: "ywezen / ykoun t9il",
          english: "to weigh",
          defFr: "Être lourd ou léger, en kilos.",
          pos: "verbe"
        },
        {
          fr: "fragile",
          darija: "fragile / kaytkesser b sahla",
          english: "fragile",
          defFr: "On peut le casser facilement.",
          pos: "adjectif"
        },
        {
          fr: "lourd",
          darija: "t9il",
          english: "heavy",
          defFr: "Difficile à porter, beaucoup de kilos.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Ne... jamais / toujours : jamais tout seul, toujours l'étiquette",
        note: {
          darija: "'Toujours' = dima, 'jamais' = abadan. Exemple: vous mettrez toujours l'étiquette, jamais tout seul.",
          english: "'Toujours' = always, 'jamais' = never. Example: vous mettrez toujours l'étiquette, jamais tout seul.",
          francais: "« Toujours » = chaque fois, « jamais » = zéro fois."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "apprend",
          tense: "present",
          infinitive: "apprendre",
          person: "il"
        },
        {
          form: "pèse",
          tense: "present",
          infinitive: "peser",
          person: "il"
        },
        {
          form: "pensait",
          tense: "imparfait",
          infinitive: "penser",
          person: "il"
        },
        {
          form: "c'était facile",
          tense: "imparfait",
          infinitive: "être",
          person: "ce"
        },
        {
          form: "a scanné",
          tense: "passeCompose",
          infinitive: "scanner",
          person: "il"
        },
        {
          form: "a appelé",
          tense: "passeCompose",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "l'ont mis",
          tense: "passeCompose",
          infinitive: "mettre",
          person: "ils"
        },
        {
          form: "mettrez",
          tense: "futurSimple",
          infinitive: "mettre",
          person: "vous"
        },
        {
          form: "scannera",
          tense: "futurSimple",
          infinitive: "scanner",
          person: "il"
        },
        {
          form: "portera",
          tense: "futurSimple",
          infinitive: "porter",
          person: "il"
        },
        {
          form: "mettrons",
          tense: "futurSimple",
          infinitive: "mettre",
          person: "nous"
        }
      ],
      expressions: [
        {
          text: "sans problème",
          darija: "bla mochkil",
          english: "without a problem",
          defFr: "Facile, tout va bien."
        },
        {
          text: "en fait",
          darija: "f lwa9i3 / en fait (oral)",
          english: "actually / in fact",
          defFr: "Pour dire la vérité après une surprise."
        },
        {
          text: "pèse une tonne",
          darija: "t9il bhal tonne (exagération)",
          english: "weighs a ton",
          defFr: "Très très lourd, c'est une exagération drôle."
        }
      ],
      extension: {
        line: "Malgré le poids des colis, l'utilisation du chariot a rendu la tâche beaucoup plus facile.",
        question: "Pourquoi la tâche est plus facile ?",
        answerHint: {
          darija: "Hit sta3mlou chariot l colis t9il.",
          english: "Because they used the trolley for the heavy parcel.",
          francais: "Parce qu'ils ont utilisé le chariot pour le colis lourd."
        }
      }
    },
    {
      id: "logistique-livraison-client-absent",
      seasonId: "saison-logistique",
      n: 4,
      titleFr: "Livraison : client absent",
      titleDarija: "Livraison: client ma kaynch",
      titleEn: "Delivery: client not home",
      emoji: "🚚",
      scene: {
        darija: "Amine kaywessel colis, client absent, voisin gentil w point relais.",
        english: "Amine delivers parcels: absent client, kind neighbour and pickup point.",
        francais: "Amine livre des colis : client absent, voisin gentil et point relais."
      },
      paragraphs: [
        "Samedi, Amine part en livraison avec Yassine dans un petit camion. Avant, il livrait seulement des pizzas à vélo, le soir. Aujourd'hui, il a vingt colis et une liste d'adresses. Le premier client habite au cinquième étage, sans ascenseur. Amine monte les escaliers en courant.",
        "Il a sonné trois fois, mais personne n'a répondu. Il a appelé le client : pas de réponse. Alors, il a sonné chez le voisin. Une dame gentille a ouvert la porte : « Je peux garder le colis pour lui, pas de problème. » Amine a écrit son nom sur le bon de livraison.",
        "Pour le colis suivant, le client était absent aussi. Cette fois, Amine a déposé le colis dans un point relais, près de la boulangerie. Yassine a dit : « Tu vois, il y a toujours une solution. » Demain, Amine livrera dans un nouveau quartier, et il appellera les clients avant d'arriver."
      ],
      dialogue: [
        {
          speaker: "Amine",
          formal: "Bonjour madame, je livre un colis pour votre voisin, mais il est absent.",
          oral: "Bonjour madame, j'ai un colis pour votre voisin, mais y'a personne chez lui.",
          darija: "Salam madame, kanwessel colis l jarek, walakin ma kaynch.",
          english: "Hello madam, I'm delivering a parcel for your neighbour, but he's not home.",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        },
        {
          speaker: "La voisine",
          formal: "Bonjour, vous pouvez me le laisser, je le lui donnerai ce soir.",
          oral: "Bonjour, laissez-le-moi, je lui donnerai ce soir.",
          darija: "Salam, t9der tkhellih liya, ghadi n3tih lih lila.",
          english: "Hello, you can leave it with me, I'll give it to him tonight.",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        },
        {
          speaker: "Amine",
          formal: "Merci beaucoup. Vous pouvez signer ici, s'il vous plaît ?",
          oral: "Merci beaucoup ! Vous pouvez signer là, s'il vous plaît ?",
          darija: "Choukran bezzaf. T9der tsini hna, 3afak ?",
          english: "Thank you very much. Can you sign here, please?",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        },
        {
          speaker: "La voisine",
          formal: "Bien sûr. Et bon courage, le cinquième étage sans ascenseur, ce n'est pas facile !",
          oral: "Bien sûr. Et bon courage, hein, cinquième sans ascenseur, c'est pas facile !",
          darija: "Bien sûr. W bon courage, lkhames bla ascenseur, machi sahal !",
          english: "Of course. And good luck, fifth floor without a lift isn't easy!",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Le client est absent et le voisin ne répond pas. Qu'est-ce que tu fais ?",
          prompt: {
            darija: "Client absent w jjar ma kayjawbch. Chno tdir ?",
            english: "The client is out and the neighbour doesn't answer. What do you do?",
            francais: "Le client est absent et le voisin ne répond pas. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je dépose le colis dans un point relais et je laisse un avis au client.",
              outcome: {
                darija: "Hel professionnel: colis f aman w client 3ndo info.",
                english: "Professional: parcel is safe and client is informed.",
                francais: "Professionnel : le colis est en sécurité et le client est informé."
              },
              good: true
            },
            {
              text: "Je laisse le colis devant la porte, dans la rue.",
              outcome: {
                darija: "Y9der ytsre9. Abadan.",
                english: "It could be stolen. Never.",
                francais: "On peut le voler. Jamais."
              }
            },
            {
              text: "Je garde le colis chez moi ce soir.",
              outcome: {
                darija: "La, colis machi dyalek.",
                english: "No, the parcel isn't yours.",
                francais: "Non, le colis n'est pas à toi."
              }
            }
          ]
        },
        {
          promptFr: "Tu montes cinq étages et tu es fatigué. Le client ouvre enfin. Tu dis quoi ?",
          prompt: {
            darija: "Tle3ti 5 étages w nta 3ayyan. Client hel lbab. Chno tgoul ?",
            english: "You climbed five floors and you're tired. The client finally opens. What do you say?",
            francais: "Tu montes cinq étages, tu es fatigué. Le client ouvre. Tu dis quoi ?"
          },
          options: [
            {
              text: "« Bonjour, voici votre colis. Vous pouvez signer ici, s'il vous plaît ? »",
              outcome: {
                darija: "Poli w professionnel, hata w nta 3ayyan.",
                english: "Polite and professional, even when tired.",
                francais: "Poli et professionnel, même fatigué."
              },
              good: true
            },
            {
              text: "« Enfin ! Vous étiez où ? »",
              outcome: {
                darija: "Ma polite ch m3a client.",
                english: "Not polite with a client.",
                francais: "Pas poli avec un client."
              }
            },
            {
              text: "Tu donnes le colis sans un mot et tu pars.",
              outcome: {
                darija: "Khassek tehder w tsini.",
                english: "You must speak and get a signature.",
                francais: "Il faut parler et faire signer."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "La voisine",
        npcLine: "Bonjour, vous cherchez quelqu'un ?",
        prompt: {
          darija: "Jawb voisine b vous: goul belli 3ndek colis l jjar, howa absent, w sewelha wach t9der tkhellih 3ndha w tsini.",
          english: "Answer the neighbour with vous: you have a parcel for her neighbour, he's absent, ask if she can keep it and sign.",
          francais: "Réponds à la voisine avec vous : un colis pour son voisin absent, peut-elle le garder et signer ?"
        },
        keywordGroups: [
          [
            "colis"
          ],
          [
            "voisin",
            "absent"
          ],
          [
            "garder",
            "laisser",
            "prendre"
          ],
          [
            "signer",
            "signature"
          ]
        ],
        tenseMarkers: [
          "je livre",
          "il est absent",
          "vous pouvez"
        ],
        polite: "vous",
        modelFormal: "Bonjour madame, je livre un colis pour votre voisin, mais il est absent. Vous pouvez le garder et signer ici, s'il vous plaît ?",
        modelOral: "Bonjour madame, j'ai un colis pour votre voisin, mais y'a personne. Vous pouvez le garder et signer là ?",
        correction: {
          darija: "M3a voisine/client: vous + 's'il vous plaît' + 'merci beaucoup'.",
          english: "With a neighbour/client: vous + 's'il vous plaît' + 'merci beaucoup'.",
          francais: "Avec une voisine : vous, « s'il vous plaît », « merci beaucoup »."
        }
      },
      questions: [
        {
          q: "Avec qui Amine part en livraison samedi ?",
          options: [
            "Avec Sophie",
            "Avec Yassine",
            "Avec Khaoula"
          ],
          answer: 1,
          whyDarija: "\"Amine part en livraison avec Yassine\".",
          whyEn: "\"Amine part en livraison avec Yassine\"."
        },
        {
          q: "Pourquoi Amine monte les escaliers en courant ?",
          options: [
            "Le client habite au cinquième, sans ascenseur",
            "Il fait du sport",
            "Le camion est en feu"
          ],
          answer: 0,
          whyDarija: "Client f lkhames, bla ascenseur.",
          whyEn: "The client is on the fifth floor, no lift."
        },
        {
          q: "Qui garde le premier colis ?",
          options: [
            "La boulangerie",
            "Une voisine gentille",
            "Sophie"
          ],
          answer: 1,
          whyDarija: "Jjara gentille khdat colis.",
          whyEn: "A kind neighbour kept the parcel."
        },
        {
          q: "Où Amine dépose le deuxième colis ?",
          options: [
            "Devant la porte",
            "Dans un point relais",
            "Chez lui"
          ],
          answer: 1,
          whyDarija: "\"Il a déposé le colis dans un point relais\".",
          whyEn: "\"Il a déposé le colis dans un point relais\"."
        }
      ],
      keyPhrases: [
        {
          fr: "Je livre un colis pour votre voisin.",
          oral: "J'ai un colis pour votre voisin.",
          darija: "Kanwessel colis l jarek.",
          english: "I'm delivering a parcel for your neighbour."
        },
        {
          fr: "Le client est absent.",
          oral: "Y'a personne chez le client.",
          darija: "Client ma kaynch.",
          english: "The client is not home."
        },
        {
          fr: "Vous pouvez signer ici, s'il vous plaît ?",
          oral: "Vous pouvez signer là, s'il vous plaît ?",
          darija: "T9der tsini hna, 3afak ?",
          english: "Can you sign here, please?"
        },
        {
          fr: "Je dépose le colis au point relais.",
          oral: "Je le dépose au point relais.",
          darija: "Ghadi n7et colis f point relais.",
          english: "I'll drop the parcel at the pickup point."
        },
        {
          fr: "Je vous appelle avant d'arriver.",
          oral: "Je vous appelle avant, d'accord ?",
          darija: "Ghadi n3eyyet lik 9bel ma nwsel.",
          english: "I'll call you before arriving."
        },
        {
          fr: "Bon courage et bonne journée !",
          oral: "Bon courage, bonne journée !",
          darija: "Bon courage w nhar zwin !",
          english: "Good luck and have a good day!"
        }
      ],
      vocab: [
        {
          fr: "une livraison",
          darija: "livraison / tawssil",
          english: "a delivery",
          defFr: "Apporter un colis chez un client.",
          pos: "nom"
        },
        {
          fr: "un camion",
          darija: "camion / chahina sgira",
          english: "a van / truck",
          defFr: "Un grand véhicule pour les colis.",
          pos: "nom"
        },
        {
          fr: "une adresse",
          darija: "adresse / 3onwan",
          english: "an address",
          defFr: "Le numéro et la rue d'une maison.",
          pos: "nom"
        },
        {
          fr: "un étage",
          darija: "étage / taba9",
          english: "a floor",
          defFr: "Le niveau dans un immeuble : premier, deuxième...",
          pos: "nom"
        },
        {
          fr: "un ascenseur",
          darija: "ascenseur / mass3ad",
          english: "a lift / elevator",
          defFr: "La machine pour monter sans escaliers.",
          pos: "nom"
        },
        {
          fr: "un voisin",
          darija: "jjar",
          english: "a neighbour",
          defFr: "La personne qui habite à côté.",
          pos: "nom"
        },
        {
          fr: "un point relais",
          darija: "point relais / magasin kaykhelli colis",
          english: "a pickup point",
          defFr: "Un magasin où on laisse les colis des clients absents.",
          pos: "nom"
        },
        {
          fr: "sonner",
          darija: "ysonni / yde99 lbab",
          english: "to ring (the bell)",
          defFr: "Appuyer sur le bouton à la porte.",
          pos: "verbe"
        },
        {
          fr: "déposer",
          darija: "y7et / ykhelli",
          english: "to drop off",
          defFr: "Laisser quelque chose dans un endroit.",
          pos: "verbe"
        },
        {
          fr: "signer",
          darija: "ysini",
          english: "to sign",
          defFr: "Écrire son nom sur un papier officiel.",
          pos: "verbe"
        },
        {
          fr: "absent",
          darija: "ma kaynch / absent",
          english: "absent / not home",
          defFr: "La personne n'est pas là.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Personne ne... : personne n'a répondu",
        note: {
          darija: "'Personne' + ne + verbe = hta wa7ed ma... Exemple: personne n'a répondu = hta wa7ed ma jawb.",
          english: "'Personne' + ne + verb = nobody... Example: personne n'a répondu = nobody answered.",
          francais: "« Personne » + ne + verbe : personne n'a répondu = zéro réponse."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "part",
          tense: "present",
          infinitive: "partir",
          person: "il"
        },
        {
          form: "habite",
          tense: "present",
          infinitive: "habiter",
          person: "il"
        },
        {
          form: "monte",
          tense: "present",
          infinitive: "monter",
          person: "il"
        },
        {
          form: "livrait",
          tense: "imparfait",
          infinitive: "livrer",
          person: "il"
        },
        {
          form: "était absent",
          tense: "imparfait",
          infinitive: "être",
          person: "il"
        },
        {
          form: "a sonné",
          tense: "passeCompose",
          infinitive: "sonner",
          person: "il"
        },
        {
          form: "a appelé",
          tense: "passeCompose",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "a déposé",
          tense: "passeCompose",
          infinitive: "déposer",
          person: "il"
        },
        {
          form: "livrera",
          tense: "futurSimple",
          infinitive: "livrer",
          person: "il"
        },
        {
          form: "appellera",
          tense: "futurSimple",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "donnerai",
          tense: "futurSimple",
          infinitive: "donner",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "point relais",
          darija: "magasin dyal les colis",
          english: "pickup point",
          defFr: "Un magasin qui garde les colis des clients absents."
        },
        {
          text: "pas de problème",
          darija: "ma kayn mochkil",
          english: "no problem",
          defFr: "C'est facile, je peux le faire."
        },
        {
          text: "bon courage",
          darija: "bon courage / Allah y3awnek",
          english: "good luck / hang in there",
          defFr: "On dit ça pour encourager quelqu'un."
        }
      ],
      extension: {
        line: "Bien que le client ait été absent, la voisine a accepté de réceptionner le colis.",
        question: "Qui a réceptionné le colis ?",
        answerHint: {
          darija: "Jjara hiya li khdat colis.",
          english: "The neighbour received the parcel.",
          francais: "La voisine a reçu le colis."
        }
      }
    },
    {
      id: "logistique-retard-adresse",
      seasonId: "saison-logistique",
      n: 5,
      titleFr: "Retard et mauvaise adresse",
      titleDarija: "Retard w adresse ghalta",
      titleEn: "Late and wrong address",
      emoji: "🗺️",
      scene: {
        darija: "Chta, GPS ghalat, adresse ghalta... w client kaydehk f lekher.",
        english: "Rain, a wrong GPS, a wrong address... and a laughing client at the end.",
        francais: "Pluie, GPS faux, mauvaise adresse... et un client qui rit à la fin."
      },
      paragraphs: [
        "Lundi, il pleut beaucoup et la circulation est terrible. Amine suit le GPS, mais l'adresse du client est fausse : c'est le numéro 12, pas le 21. Avant, il détestait demander son chemin. Maintenant, il respire et il demande poliment à une dame dans la rue.",
        "La dame a montré la bonne rue avec le sourire. Amine a appelé le client pour expliquer le retard : « Excusez-moi, je suis désolé, j'arrive dans dix minutes. » Le client a répondu calmement. Quand Amine est arrivé, le client a ri : « Le GPS envoie tout le monde chez mon voisin ! »",
        "Amine a donné le colis et il s'est excusé encore une fois. Le client lui a offert un café chaud. De retour à l'entrepôt, Sophie a dit : « Vous avez bien géré le problème. Demain, nous vérifierons les adresses avant de partir. » Amine écrira cette histoire drôle à Khaoula ce soir."
      ],
      dialogue: [
        {
          speaker: "Amine",
          formal: "Bonjour monsieur, excusez-moi pour le retard, l'adresse était fausse.",
          oral: "Bonjour monsieur, désolé pour le retard, l'adresse était fausse, en fait.",
          darija: "Salam monsieur, sme7 liya 3la retard, l'adresse kant ghalta.",
          english: "Hello sir, sorry for the delay, the address was wrong.",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        },
        {
          speaker: "Le client",
          formal: "Ce n'est pas grave, le GPS fait toujours cette erreur ici.",
          oral: "C'est pas grave, le GPS fait toujours cette erreur ici.",
          darija: "Ma kayn mochkil, GPS dima kaydir had lghalta hna.",
          english: "It's fine, the GPS always makes that mistake here.",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        },
        {
          speaker: "Amine",
          formal: "Merci de votre compréhension. Voici votre colis, il est en bon état.",
          oral: "Merci beaucoup. Voilà votre colis, il est en bon état.",
          darija: "Choukran 3la tfahom dyalek. Ha colis dyalek, f hala mzyana.",
          english: "Thank you for understanding. Here is your parcel, it's in good condition.",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        },
        {
          speaker: "Le client",
          formal: "Parfait, merci. La prochaine fois, vous connaîtrez la rue !",
          oral: "Parfait, merci ! La prochaine fois, vous connaîtrez la rue, hein !",
          darija: "Parfait, choukran. Mera jaya, ghadi t3ref zen9a !",
          english: "Perfect, thank you. Next time, you'll know the street!",
          register: {
            darija: "M3a client wla voisin: vous dima, poli. Ma tsta3melch argot.",
            english: "With a client or neighbour: always vous, polite. No slang.",
            francais: "Avec un client ou un voisin : toujours vous, poli. Pas d'argot."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Tu es en retard à cause d'une mauvaise adresse. Qu'est-ce que tu fais ?",
          prompt: {
            darija: "Nta retard bsabab adresse ghalta. Chno tdir ?",
            english: "You're late because of a wrong address. What do you do?",
            francais: "Tu es en retard à cause d'une mauvaise adresse. Tu fais quoi ?"
          },
          options: [
            {
              text: "J'appelle le client, je m'excuse et je dis l'heure d'arrivée.",
              outcome: {
                darija: "Client kayfhem ila 3lemtih bekri.",
                english: "The client understands if you warn him early.",
                francais: "Le client comprend si tu préviens tôt."
              },
              good: true
            },
            {
              text: "Je ne dis rien et j'arrive une heure plus tard.",
              outcome: {
                darija: "Client ghadi yt9elle9 bezzaf.",
                english: "The client will be very annoyed.",
                francais: "Le client sera très énervé."
              }
            },
            {
              text: "Je rentre à l'entrepôt avec le colis.",
              outcome: {
                darija: "Livraison ma tsalat ch, problème.",
                english: "Delivery not done, a problem.",
                francais: "La livraison n'est pas faite, c'est un problème."
              }
            }
          ]
        },
        {
          promptFr: "Le GPS dit une rue, mais tu ne trouves pas le numéro. Tu fais quoi ?",
          prompt: {
            darija: "GPS kaygoul zen9a, walakin ma l9itich numero. Chno tdir ?",
            english: "The GPS shows a street but you can't find the number. What do you do?",
            francais: "Le GPS dit une rue, mais tu ne trouves pas le numéro. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je demande poliment : « Excusez-moi, le numéro 12, c'est où ? »",
              outcome: {
                darija: "Sewel nass: sahal w zerba.",
                english: "Ask people: easy and fast.",
                francais: "Demander aux gens : simple et rapide."
              },
              good: true
            },
            {
              text: "Je sonne à toutes les portes de la rue.",
              outcome: {
                darija: "Ghadi tderanger ga3 nass.",
                english: "You'll disturb everyone.",
                francais: "Tu vas déranger tout le monde."
              }
            },
            {
              text: "Je laisse le colis au numéro 21.",
              outcome: {
                darija: "Adresse ghalta = colis ghalat.",
                english: "Wrong address = wrong parcel.",
                francais: "Mauvaise adresse = mauvais colis."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Le client",
        npcLine: "Allô ? Vous êtes où ? J'attends mon colis.",
        prompt: {
          darija: "Jawb client b vous: t2ssef 3la retard, adresse kant ghalta, w ghadi twsel f 10 minutes.",
          english: "Answer the client with vous: apologise for the delay, the address was wrong, you'll arrive in 10 minutes.",
          francais: "Réponds au client avec vous : excuse-toi pour le retard, l'adresse était fausse, tu arrives dans 10 minutes."
        },
        keywordGroups: [
          [
            "desole",
            "excusez"
          ],
          [
            "retard"
          ],
          [
            "adresse"
          ],
          [
            "minutes",
            "arrive"
          ]
        ],
        tenseMarkers: [
          "je suis desole",
          "j'arrive",
          "etait fausse"
        ],
        polite: "vous",
        modelFormal: "Excusez-moi monsieur, je suis désolé pour le retard. L'adresse était fausse, mais j'arrive dans dix minutes.",
        modelOral: "Désolé monsieur, vraiment. L'adresse était fausse, mais j'arrive dans dix minutes, promis.",
        correction: {
          darija: "S'excuser: 'excusez-moi, je suis désolé pour le retard' + heure d'arrivée.",
          english: "Apologising: 'excusez-moi, je suis désolé pour le retard' + arrival time.",
          francais: "S'excuser : « excusez-moi, je suis désolé pour le retard » + l'heure d'arrivée."
        }
      },
      questions: [
        {
          q: "Quel temps fait-il lundi ?",
          options: [
            "Il fait beau",
            "Il pleut beaucoup",
            "Il neige"
          ],
          answer: 1,
          whyDarija: "\"Il pleut beaucoup et la circulation est terrible\".",
          whyEn: "\"Il pleut beaucoup\" on Monday."
        },
        {
          q: "Quel est le bon numéro de l'adresse ?",
          options: [
            "Le 21",
            "Le 12",
            "Le 2"
          ],
          answer: 1,
          whyDarija: "\"C'est le numéro 12, pas le 21\".",
          whyEn: "\"C'est le numéro 12, pas le 21\"."
        },
        {
          q: "Qu'est-ce qu'Amine fait pour le retard ?",
          options: [
            "Il appelle le client et s'excuse",
            "Il rentre chez lui",
            "Il cache le colis"
          ],
          answer: 0,
          whyDarija: "3eyyet l client w t2ssef.",
          whyEn: "He calls the client and apologises."
        },
        {
          q: "Qu'est-ce que le client offre à Amine ?",
          options: [
            "Un café chaud",
            "Un parapluie",
            "De l'argent"
          ],
          answer: 0,
          whyDarija: "\"Le client lui a offert un café chaud\".",
          whyEn: "\"Le client lui a offert un café chaud\"."
        }
      ],
      keyPhrases: [
        {
          fr: "Excusez-moi pour le retard.",
          oral: "Désolé pour le retard.",
          darija: "Sme7 liya 3la retard.",
          english: "Sorry for the delay."
        },
        {
          fr: "Je suis désolé, l'adresse était fausse.",
          oral: "Désolé, l'adresse était fausse en fait.",
          darija: "Ana asif, l'adresse kant ghalta.",
          english: "I'm sorry, the address was wrong."
        },
        {
          fr: "J'arrive dans dix minutes.",
          oral: "J'arrive dans dix minutes, promis.",
          darija: "Ghadi nwsel f 3echra dyal minutes.",
          english: "I'll arrive in ten minutes."
        },
        {
          fr: "Excusez-moi, le numéro 12, c'est où ?",
          oral: "Pardon, le 12, c'est où ?",
          darija: "Sme7 liya, numero 12 fin kayn ?",
          english: "Excuse me, where is number 12?"
        },
        {
          fr: "Voici votre colis, en bon état.",
          oral: "Voilà votre colis, en bon état.",
          darija: "Ha colis dyalek, f hala mzyana.",
          english: "Here is your parcel, in good condition."
        },
        {
          fr: "Merci de votre compréhension.",
          oral: "Merci beaucoup pour votre patience.",
          darija: "Choukran 3la tfahom dyalek.",
          english: "Thank you for your understanding."
        }
      ],
      vocab: [
        {
          fr: "un retard",
          darija: "retard / t2khir",
          english: "a delay",
          defFr: "Quand on arrive après l'heure prévue.",
          pos: "nom"
        },
        {
          fr: "la circulation",
          darija: "circulation / haraka dyal tonobilat",
          english: "traffic",
          defFr: "Les voitures dans les rues.",
          pos: "nom"
        },
        {
          fr: "un numéro",
          darija: "numero / ra9m",
          english: "a number",
          defFr: "12, 21 : le numéro de la maison.",
          pos: "nom"
        },
        {
          fr: "un état",
          darija: "hala / état",
          english: "a condition / state",
          defFr: "En bon état = pas cassé, propre.",
          pos: "nom"
        },
        {
          fr: "pleuvoir",
          darija: "tssb chta",
          english: "to rain",
          defFr: "Il pleut : l'eau tombe du ciel.",
          pos: "verbe"
        },
        {
          fr: "suivre",
          darija: "ytbe3",
          english: "to follow",
          defFr: "Aller derrière, ou écouter le GPS.",
          pos: "verbe"
        },
        {
          fr: "s'excuser",
          darija: "yt2ssef / ygoul sme7 liya",
          english: "to apologise",
          defFr: "Dire « excusez-moi, je suis désolé ».",
          pos: "verbe"
        },
        {
          fr: "gérer",
          darija: "ygerer / yhel mochkil",
          english: "to handle / manage",
          defFr: "Trouver une solution à un problème.",
          pos: "verbe"
        },
        {
          fr: "fausse",
          darija: "ghalta (adresse fausse)",
          english: "wrong (address)",
          defFr: "Pas correcte, pas la bonne.",
          pos: "adjectif"
        },
        {
          fr: "désolé",
          darija: "asif / désolé",
          english: "sorry",
          defFr: "On dit ça quand on fait une erreur.",
          pos: "adjectif"
        },
        {
          fr: "calmement",
          darija: "b hudou2",
          english: "calmly",
          defFr: "Sans stress, doucement.",
          pos: "adverbe"
        }
      ],
      grammar: {
        title: "S'excuser au passé et au présent : l'adresse était fausse, je suis désolé",
        note: {
          darija: "Imparfait l sabab (l'adresse était fausse), présent l i3tidar daba (je suis désolé).",
          english: "Imparfait for the reason (l'adresse était fausse), present for the apology now (je suis désolé).",
          francais: "Imparfait pour la raison, présent pour s'excuser maintenant."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "pleut",
          tense: "present",
          infinitive: "pleuvoir",
          person: "il"
        },
        {
          form: "suit",
          tense: "present",
          infinitive: "suivre",
          person: "il"
        },
        {
          form: "respire",
          tense: "present",
          infinitive: "respirer",
          person: "il"
        },
        {
          form: "je suis désolé",
          tense: "present",
          infinitive: "être",
          person: "je"
        },
        {
          form: "détestait",
          tense: "imparfait",
          infinitive: "détester",
          person: "il"
        },
        {
          form: "était fausse",
          tense: "imparfait",
          infinitive: "être",
          person: "elle"
        },
        {
          form: "a montré",
          tense: "passeCompose",
          infinitive: "montrer",
          person: "elle"
        },
        {
          form: "est arrivé",
          tense: "passeCompose",
          infinitive: "arriver",
          person: "il"
        },
        {
          form: "s'est excusé",
          tense: "passeCompose",
          infinitive: "s'excuser",
          person: "il"
        },
        {
          form: "avez bien géré",
          tense: "passeCompose",
          infinitive: "gérer",
          person: "vous"
        },
        {
          form: "vérifierons",
          tense: "futurSimple",
          infinitive: "vérifier",
          person: "nous"
        },
        {
          form: "connaîtrez",
          tense: "futurSimple",
          infinitive: "connaître",
          person: "vous"
        }
      ],
      expressions: [
        {
          text: "demander son chemin",
          darija: "ysowel 3la tri9",
          english: "to ask for directions",
          defFr: "Demander : c'est où, s'il vous plaît ?"
        },
        {
          text: "en bon état",
          darija: "f hala mzyana",
          english: "in good condition",
          defFr: "Pas cassé, comme neuf."
        },
        {
          text: "la prochaine fois",
          darija: "mera jaya",
          english: "next time",
          defFr: "La fois après celle-ci."
        }
      ],
      extension: {
        line: "Le livreur a su transformer un retard gênant en moment de bonne humeur grâce à son honnêteté.",
        question: "Comment Amine a transformé le retard ?",
        answerHint: {
          darija: "B sara7a w i3tidar, client dehk.",
          english: "With honesty and an apology, the client laughed.",
          francais: "Avec honnêteté et des excuses, le client a ri."
        }
      }
    },
    {
      id: "logistique-securite-equipe",
      seasonId: "saison-logistique",
      n: 6,
      titleFr: "Sécurité et équipe",
      titleDarija: "Sécurité w équipe",
      titleEn: "Safety and team",
      emoji: "🦺",
      scene: {
        darija: "Gants, chaussures de sécurité, pause m3a équipe, w message dyal Khaoula.",
        english: "Gloves, safety shoes, a team break, and a message from Khaoula.",
        francais: "Gants, chaussures de sécurité, pause avec l'équipe, et un message de Khaoula."
      },
      paragraphs: [
        "Mardi matin, Sophie fait une réunion de sécurité avec toute l'équipe. Avant, Amine travaillait sans gants et il avait mal aux mains le soir. Maintenant, il porte des gants et des chaussures de sécurité. Sophie explique : « La sécurité, ce n'est pas une option, c'est une règle. »",
        "Pendant la pause, Yassine a partagé son sandwich et Amine a raconté ses erreurs de la semaine. Tout le monde a ri. Puis Sophie a montré le nouveau planning : Amine travaillera le matin la semaine prochaine. « Et le samedi, tu seras libre », elle a ajouté avec le sourire.",
        "L'après-midi, un nouveau collègue est arrivé et Amine l'a aidé, comme Yassine l'avait aidé avant. Le soir, Khaoula lui a envoyé un message : « Alors, chef de l'entrepôt ? » Amine a répondu en riant. Demain, il commencera tôt, mais il continuera avec cette équipe solidaire."
      ],
      dialogue: [
        {
          speaker: "Sophie",
          formal: "Amine, vous portez vos gants et vos chaussures de sécurité ?",
          oral: "Amine, t'as tes gants et tes chaussures de sécurité ?",
          darija: "Amine, labes les gants w chaussures de sécurité dyalek ?",
          english: "Amine, are you wearing your gloves and safety shoes?",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, je les porte tous les jours maintenant, promis.",
          oral: "Ouais, je les porte tous les jours maintenant, promis.",
          darija: "Ah, kanlbeshom kol nhar daba, wa3d.",
          english: "Yes, I wear them every day now, promise.",
          register: {
            darija: "M3a manager Sophie: vous, phrase kamla w polie. Oral ghir m3a collègue 9rib.",
            english: "With manager Sophie: vous, full polite sentence. Oral only with a close colleague.",
            francais: "Avec la manager Sophie : vous, phrase complète et polie. L'oral, c'est pour un collègue proche."
          }
        },
        {
          speaker: "Yassine",
          formal: "Et pendant la pause, tu raconteras encore l'histoire du GPS ?",
          oral: "Et à la pause, tu nous racontes encore l'histoire du GPS ?",
          darija: "W f pause, ghadi t3awed lina histoire dyal GPS ?",
          english: "And at break time, will you tell the GPS story again?",
          register: {
            darija: "M3a collègue Yassine: tu, contractions, naturel. M3a manager: vous.",
            english: "With colleague Yassine: tu, contractions, natural. With the manager: vous.",
            francais: "Avec le collègue Yassine : tu et contractions, c'est naturel. Avec la manager : vous."
          }
        },
        {
          speaker: "Amine",
          formal: "Bien sûr, mais demain, nous aiderons le nouveau collègue ensemble.",
          oral: "Bien sûr ! Mais demain, on aide le nouveau collègue ensemble, hein.",
          darija: "Bien sûr, walakin ghadda ghadi n3awnou collègue jdid bjuj.",
          english: "Of course, but tomorrow we'll help the new colleague together.",
          register: {
            darija: "M3a collègue Yassine: tu, contractions, naturel. M3a manager: vous.",
            english: "With colleague Yassine: tu, contractions, natural. With the manager: vous.",
            francais: "Avec le collègue Yassine : tu et contractions, c'est naturel. Avec la manager : vous."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Tu as oublié tes gants à la maison. Sophie arrive. Tu fais quoi ?",
          prompt: {
            darija: "Nsiti les gants f dar. Sophie jaya. Chno tdir ?",
            english: "You forgot your gloves at home. Sophie is coming. What do you do?",
            francais: "Tu as oublié tes gants. Sophie arrive. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je le dis à Sophie et je demande une autre paire.",
              outcome: {
                darija: "Sarih: sécurité 9bel kolchi.",
                english: "Honest: safety before everything.",
                francais: "Honnête : la sécurité avant tout."
              },
              good: true
            },
            {
              text: "Je travaille sans gants en cachette.",
              outcome: {
                darija: "Khatar 3la yeddek, w Sophie ghadi tchouf.",
                english: "Dangerous for your hands, and Sophie will see.",
                francais: "Dangereux pour tes mains, et Sophie verra."
              }
            },
            {
              text: "Je mets des sacs en plastique sur les mains.",
              outcome: {
                darija: "Machi hel, gants ha9i9iyn darouriyn.",
                english: "Not a solution, real gloves are necessary.",
                francais: "Pas une solution, de vrais gants sont nécessaires."
              }
            }
          ]
        },
        {
          promptFr: "Un nouveau collègue ne comprend pas le scanner. Tu fais quoi ?",
          prompt: {
            darija: "Collègue jdid ma fhemch scanner. Chno tdir ?",
            english: "A new colleague doesn't understand the scanner. What do you do?",
            francais: "Un nouveau collègue ne comprend pas le scanner. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je lui montre lentement, comme Yassine m'a montré.",
              outcome: {
                darija: "Entraide: hakda équipe katb9a 9wiya.",
                english: "Helping each other: that's how a team stays strong.",
                francais: "L'entraide : comme ça, l'équipe reste forte."
              },
              good: true
            },
            {
              text: "Je ris de lui devant tout le monde.",
              outcome: {
                darija: "La, nta tani knti jdid.",
                english: "No, you were new too.",
                francais: "Non, toi aussi tu étais nouveau."
              }
            },
            {
              text: "Je fais son travail à sa place sans expliquer.",
              outcome: {
                darija: "Ma ghadi yt3allem walo.",
                english: "He won't learn anything.",
                francais: "Il n'apprendra rien."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Sophie",
        npcLine: "Amine, vous pouvez travailler samedi prochain ?",
        prompt: {
          darija: "Jawb Sophie b vous: goul belli t9der tkhdem sebt, ghadi tlbes gants w chaussures, w sewel 3la planning.",
          english: "Answer Sophie with vous: you can work Saturday, you'll wear gloves and safety shoes, and ask about the schedule.",
          francais: "Réponds à Sophie avec vous : tu peux travailler samedi, tu porteras gants et chaussures, demande le planning."
        },
        keywordGroups: [
          [
            "samedi"
          ],
          [
            "gants",
            "chaussures",
            "securite"
          ],
          [
            "planning",
            "horaire",
            "heure"
          ],
          [
            "travail",
            "travailler",
            "disponible"
          ]
        ],
        tenseMarkers: [
          "je peux",
          "je porterai",
          "samedi prochain"
        ],
        polite: "vous",
        modelFormal: "Oui Sophie, je peux travailler samedi prochain. Je porterai mes gants et mes chaussures de sécurité. Vous pouvez me montrer le planning ?",
        modelOral: "Ouais, samedi c'est bon pour moi. Gants et chaussures, promis. Tu me montres le planning ?",
        correction: {
          darija: "M3a manager: vous, w jawb wadah 3la disponibilité dyalek.",
          english: "With a manager: vous, and a clear answer about your availability.",
          francais: "Avec une manager : vous, et une réponse claire sur ta disponibilité."
        }
      },
      questions: [
        {
          q: "Qu'est-ce qu'Amine porte maintenant au travail ?",
          options: [
            "Des gants et des chaussures de sécurité",
            "Un costume",
            "Des sandales"
          ],
          answer: 0,
          whyDarija: "\"Il porte des gants et des chaussures de sécurité\".",
          whyEn: "\"Il porte des gants et des chaussures de sécurité\"."
        },
        {
          q: "Qu'est-ce que Yassine partage pendant la pause ?",
          options: [
            "Son sandwich",
            "Son téléphone",
            "Ses gants"
          ],
          answer: 0,
          whyDarija: "\"Yassine a partagé son sandwich\".",
          whyEn: "\"Yassine a partagé son sandwich\"."
        },
        {
          q: "Quand Amine sera libre ?",
          options: [
            "Le lundi",
            "Le samedi",
            "Jamais"
          ],
          answer: 1,
          whyDarija: "\"Le samedi, tu seras libre\".",
          whyEn: "\"Le samedi, tu seras libre\"."
        },
        {
          q: "Qui envoie un message à Amine le soir ?",
          options: [
            "Sophie",
            "Le client",
            "Khaoula"
          ],
          answer: 2,
          whyDarija: "Khaoula sifetat: \"Alors, chef de l'entrepôt ?\"",
          whyEn: "Khaoula sent: \"Alors, chef de l'entrepôt ?\""
        }
      ],
      keyPhrases: [
        {
          fr: "Je porte mes gants tous les jours.",
          oral: "Je les porte tous les jours, promis.",
          darija: "Kanlbes les gants kol nhar.",
          english: "I wear my gloves every day."
        },
        {
          fr: "La sécurité, c'est une règle.",
          oral: "La sécurité, c'est pas une option.",
          darija: "Sécurité hiya 9a3ida.",
          english: "Safety is a rule."
        },
        {
          fr: "Vous pouvez me montrer le planning ?",
          oral: "Tu me montres le planning ?",
          darija: "T9der twerrini planning ?",
          english: "Can you show me the schedule?"
        },
        {
          fr: "Je suis disponible samedi.",
          oral: "Samedi, c'est bon pour moi.",
          darija: "Ana disponible nhar sebt.",
          english: "I'm available on Saturday."
        },
        {
          fr: "On aide le nouveau collègue ensemble.",
          oral: "On l'aide ensemble, d'accord ?",
          darija: "Ghadi n3awnou collègue jdid bjuj.",
          english: "We'll help the new colleague together."
        },
        {
          fr: "Bonne pause, tout le monde !",
          oral: "Bonne pause à tous !",
          darija: "Pause zwina l kolchi !",
          english: "Good break, everyone!"
        }
      ],
      vocab: [
        {
          fr: "la sécurité",
          darija: "sécurité / salama",
          english: "safety",
          defFr: "Ne pas se faire mal au travail.",
          pos: "nom"
        },
        {
          fr: "des gants",
          darija: "les gants / 9ofazat",
          english: "gloves",
          defFr: "Pour protéger les mains.",
          pos: "nom"
        },
        {
          fr: "des chaussures de sécurité",
          darija: "chaussures de sécurité",
          english: "safety shoes",
          defFr: "Des chaussures fortes pour protéger les pieds.",
          pos: "nom"
        },
        {
          fr: "une pause",
          darija: "pause / istiraha",
          english: "a break",
          defFr: "Un moment pour se reposer et manger.",
          pos: "nom"
        },
        {
          fr: "un planning",
          darija: "planning / jadwal lkhedma",
          english: "a schedule",
          defFr: "Les jours et heures de travail.",
          pos: "nom"
        },
        {
          fr: "une réunion",
          darija: "réunion / ijtima3",
          english: "a meeting",
          defFr: "Un moment pour parler ensemble du travail.",
          pos: "nom"
        },
        {
          fr: "partager",
          darija: "ypartagi / y9sem",
          english: "to share",
          defFr: "Donner une partie à un ami.",
          pos: "verbe"
        },
        {
          fr: "aider",
          darija: "y3awen",
          english: "to help",
          defFr: "Faire quelque chose pour une autre personne.",
          pos: "verbe"
        },
        {
          fr: "porter",
          darija: "ylbes / yhezz",
          english: "to wear / carry",
          defFr: "Porter des gants = les avoir sur les mains.",
          pos: "verbe"
        },
        {
          fr: "solidaire",
          darija: "solidaire / kay3awnou b3dhom",
          english: "supportive / united",
          defFr: "Une équipe qui s'aide toujours.",
          pos: "adjectif"
        },
        {
          fr: "libre",
          darija: "libre / khawi (wa9t)",
          english: "free (time)",
          defFr: "Pas de travail, du temps pour soi.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Avant / maintenant : imparfait vs présent",
        note: {
          darija: "'Avant' + imparfait (je travaillais sans gants), 'maintenant' + présent (je porte des gants).",
          english: "'Avant' + imparfait, 'maintenant' + present: your progress in two tenses.",
          francais: "« Avant » + imparfait, « maintenant » + présent : ton progrès."
        },
        linkView: "verbs"
      },
      tenses: [
        {
          form: "fait",
          tense: "present",
          infinitive: "faire",
          person: "elle"
        },
        {
          form: "porte",
          tense: "present",
          infinitive: "porter",
          person: "il"
        },
        {
          form: "explique",
          tense: "present",
          infinitive: "expliquer",
          person: "elle"
        },
        {
          form: "travaillait",
          tense: "imparfait",
          infinitive: "travailler",
          person: "il"
        },
        {
          form: "avait mal",
          tense: "imparfait",
          infinitive: "avoir",
          person: "il"
        },
        {
          form: "a partagé",
          tense: "passeCompose",
          infinitive: "partager",
          person: "il"
        },
        {
          form: "a raconté",
          tense: "passeCompose",
          infinitive: "raconter",
          person: "il"
        },
        {
          form: "est arrivé",
          tense: "passeCompose",
          infinitive: "arriver",
          person: "il"
        },
        {
          form: "a envoyé",
          tense: "passeCompose",
          infinitive: "envoyer",
          person: "elle"
        },
        {
          form: "travaillera",
          tense: "futurSimple",
          infinitive: "travailler",
          person: "il"
        },
        {
          form: "seras libre",
          tense: "futurSimple",
          infinitive: "être",
          person: "tu"
        },
        {
          form: "aiderons",
          tense: "futurSimple",
          infinitive: "aider",
          person: "nous"
        }
      ],
      expressions: [
        {
          text: "chaussures de sécurité",
          darija: "chaussures dyal sécurité",
          english: "safety shoes",
          defFr: "Des chaussures fortes pour le travail."
        },
        {
          text: "pendant la pause",
          darija: "f wa9t pause",
          english: "during the break",
          defFr: "Au moment du repos."
        },
        {
          text: "tous les jours",
          darija: "kol nhar",
          english: "every day",
          defFr: "Lundi, mardi, mercredi... chaque jour."
        }
      ],
      extension: {
        line: "L'entraide au sein de l'équipe a permis à Amine de progresser rapidement malgré ses débuts difficiles.",
        question: "Qu'est-ce qui a aidé Amine à progresser ?",
        answerHint: {
          darija: "L'entraide dyal équipe.",
          english: "The team's mutual help.",
          francais: "L'entraide de l'équipe."
        }
      }
    }
  ]
};

const etudiantSeason: Season = {
  id: "saison-etudiant",
  path: "etudiant",
  titleFr: "Étudiant & vie quotidienne",
  titleDarija: "Étudiant w hyat yawmiya",
  titleEn: "Student & everyday life",
  emoji: "🎓",
  color: "#0891b2",
  characters: [
    "Amine",
    "Khaoula",
    "Yassine (ami)",
    "Le professeur",
    "Le propriétaire"
  ],
  chapters: [
    {
      id: "etudiant-inscription-universite",
      seasonId: "saison-etudiant",
      n: 1,
      titleFr: "Université : l'inscription",
      titleDarija: "Université: inscription",
      titleEn: "University: registration",
      emoji: "🎓",
      scene: {
        darija: "Amine kaytsajjel f université: secrétariat, carte étudiante, emploi du temps.",
        english: "Amine registers at university: office, student card, timetable.",
        francais: "Amine s'inscrit à l'université : secrétariat, carte étudiante, emploi du temps."
      },
      paragraphs: [
        "En septembre, Amine arrive à l'université pour son inscription. Avant, il regardait les étudiants de loin et il rêvait d'étudier en France. Aujourd'hui, il entre au secrétariat avec son dossier : passeport, diplôme et photo. Son cœur bat vite, mais il a préparé ses phrases.",
        "La dame du secrétariat a vérifié ses papiers et elle a souri : « Tout est complet. Voici votre carte étudiante. » Amine a regardé la carte comme un trésor. Khaoula, qui étudiait déjà là, a pris une photo : « Premier jour officiel, monsieur l'étudiant ! » Tout le monde a ri.",
        "Ensuite, Amine a reçu son emploi du temps : cours le matin, travaux pratiques l'après-midi. Il a noté les salles et les horaires dans son téléphone. Demain, il commencera les cours de programmation. Ce soir, il appellera sa famille pour raconter cette grande journée."
      ],
      dialogue: [
        {
          speaker: "Amine",
          formal: "Bonjour madame, je viens pour mon inscription, voici mon dossier.",
          oral: "Bonjour madame, je viens pour l'inscription, voilà mon dossier.",
          darija: "Salam madame, jit l inscription, ha dossier dyali.",
          english: "Hello madam, I'm here for my registration, here is my file.",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        },
        {
          speaker: "La secrétaire",
          formal: "Bonjour, merci. Vous avez aussi une photo et votre diplôme ?",
          oral: "Bonjour ! T'as aussi une photo et ton diplôme ?",
          darija: "Salam, choukran. 3ndek tani photo w diplôme dyalek ?",
          english: "Hello, thank you. Do you also have a photo and your diploma?",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, tout est dans le dossier. La carte étudiante sera prête quand ?",
          oral: "Ouais, tout est dans le dossier. La carte étudiante, elle sera prête quand ?",
          darija: "Ah, kolchi f dossier. Carte étudiante ghadi tkoun wajda imta ?",
          english: "Yes, everything is in the file. When will the student card be ready?",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        },
        {
          speaker: "La secrétaire",
          formal: "Elle est prête maintenant. Bienvenue à l'université, et bonne rentrée !",
          oral: "Elle est prête, là, maintenant. Bienvenue, et bonne rentrée !",
          darija: "Wajda daba. Marhba bik f université, w bonne rentrée !",
          english: "It's ready now. Welcome to the university, and have a good start of term!",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Il te manque une photo pour l'inscription. Tu fais quoi ?",
          prompt: {
            darija: "Na9sak photo l inscription. Chno tdir ?",
            english: "You're missing a photo for registration. What do you do?",
            francais: "Il te manque une photo pour l'inscription. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je demande : « Je peux l'apporter demain matin, s'il vous plaît ? »",
              outcome: {
                darija: "Poli w kayl9a hel.",
                english: "Polite and finds a solution.",
                francais: "Poli, et ça trouve une solution."
              },
              good: true
            },
            {
              text: "Je pars sans rien dire et j'abandonne.",
              outcome: {
                darija: "La, ma tkhallach 3la helmek 3la photo.",
                english: "No, don't give up your dream for a photo.",
                francais: "Non, n'abandonne pas ton rêve pour une photo."
              }
            },
            {
              text: "Je donne la photo de Khaoula.",
              outcome: {
                darija: "La ! Photo khassa tkoun dyalek nta.",
                english: "No! The photo must be yours.",
                francais: "Non ! La photo doit être la tienne."
              }
            }
          ]
        },
        {
          promptFr: "Tu ne comprends pas l'emploi du temps. Tu fais quoi ?",
          prompt: {
            darija: "Ma fhemti emploi du temps. Chno tdir ?",
            english: "You don't understand the timetable. What do you do?",
            francais: "Tu ne comprends pas l'emploi du temps. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je demande à Khaoula de m'expliquer les salles et les horaires.",
              outcome: {
                darija: "Sewel sahbek: normal f université.",
                english: "Ask your friend: normal at university.",
                francais: "Demander à une amie : normal à l'université."
              },
              good: true
            },
            {
              text: "Je vais dans une salle au hasard chaque jour.",
              outcome: {
                darija: "Ghadi tghayyeb 3la cours sahih.",
                english: "You'll miss the right class.",
                francais: "Tu vas manquer le bon cours."
              }
            },
            {
              text: "Je reste à la maison toute la semaine.",
              outcome: {
                darija: "La, cours kaybdaw daba.",
                english: "No, classes start now.",
                francais: "Non, les cours commencent maintenant."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "La secrétaire",
        npcLine: "Bonjour, je peux vous aider ?",
        prompt: {
          darija: "Jawb secrétariat b vous: goul belli jiti l inscription, 3ndek dossier kamel, w sewel 3la carte étudiante.",
          english: "Answer the office with vous: you came for registration, your file is complete, ask about the student card.",
          francais: "Réponds au secrétariat avec vous : inscription, dossier complet, question sur la carte étudiante."
        },
        keywordGroups: [
          [
            "inscription"
          ],
          [
            "dossier",
            "papiers",
            "documents"
          ],
          [
            "carte"
          ],
          [
            "etudiante",
            "etudiant"
          ]
        ],
        tenseMarkers: [
          "je viens",
          "j'ai prepare",
          "sera prete"
        ],
        polite: "vous",
        modelFormal: "Bonjour madame, je viens pour mon inscription. J'ai préparé mon dossier complet. La carte étudiante sera prête quand, s'il vous plaît ?",
        modelOral: "Bonjour madame, je viens pour l'inscription, dossier complet et tout. La carte, elle sera prête quand ?",
        correction: {
          darija: "M3a secrétariat: vous + 'bonjour madame' + 's'il vous plaît'.",
          english: "With office staff: vous + 'bonjour madame' + 's'il vous plaît'.",
          francais: "Au secrétariat : vous, « bonjour madame », « s'il vous plaît »."
        }
      },
      questions: [
        {
          q: "Pourquoi Amine va à l'université en septembre ?",
          options: [
            "Pour son inscription",
            "Pour un match",
            "Pour manger"
          ],
          answer: 0,
          whyDarija: "\"Amine arrive à l'université pour son inscription\".",
          whyEn: "\"Amine arrive à l'université pour son inscription\"."
        },
        {
          q: "Qu'est-ce qu'il y a dans son dossier ?",
          options: [
            "Passeport, diplôme et photo",
            "Des livres",
            "Un sandwich"
          ],
          answer: 0,
          whyDarija: "Dossier fih passeport, diplôme w photo.",
          whyEn: "The file has passport, diploma and photo."
        },
        {
          q: "Qui prend une photo d'Amine ?",
          options: [
            "La secrétaire",
            "Khaoula",
            "Le professeur"
          ],
          answer: 1,
          whyDarija: "Khaoula khdat photo: \"monsieur l'étudiant !\"",
          whyEn: "Khaoula took a photo: \"monsieur l'étudiant !\""
        },
        {
          q: "Quand commencent les cours de programmation ?",
          options: [
            "Demain",
            "Dans un an",
            "Jamais"
          ],
          answer: 0,
          whyDarija: "\"Demain, il commencera les cours de programmation\".",
          whyEn: "\"Demain, il commencera les cours de programmation\"."
        }
      ],
      keyPhrases: [
        {
          fr: "Je viens pour mon inscription.",
          oral: "Je viens pour l'inscription.",
          darija: "Jit l inscription.",
          english: "I'm here for my registration."
        },
        {
          fr: "Voici mon dossier, tout est complet.",
          oral: "Voilà mon dossier, tout est là.",
          darija: "Ha dossier dyali, kolchi kamel.",
          english: "Here is my file, everything is complete."
        },
        {
          fr: "La carte étudiante sera prête quand ?",
          oral: "La carte, elle sera prête quand ?",
          darija: "Carte étudiante ghadi tkoun wajda imta ?",
          english: "When will the student card be ready?"
        },
        {
          fr: "Où est la salle de cours, s'il vous plaît ?",
          oral: "La salle de cours, c'est où ?",
          darija: "Fin kayn salle dyal cours, 3afak ?",
          english: "Where is the classroom, please?"
        },
        {
          fr: "Je note les horaires dans mon téléphone.",
          oral: "Je note tout dans mon téléphone.",
          darija: "Kankteb les horaires f téléphone dyali.",
          english: "I note the times in my phone."
        },
        {
          fr: "Bonne rentrée à tous !",
          oral: "Bonne rentrée tout le monde !",
          darija: "Bonne rentrée l kolchi !",
          english: "Happy start of term, everyone!"
        }
      ],
      vocab: [
        {
          fr: "une inscription",
          darija: "inscription / tasjil",
          english: "registration",
          defFr: "Écrire son nom pour commencer à l'université.",
          pos: "nom"
        },
        {
          fr: "le secrétariat",
          darija: "secrétariat / maktab idari",
          english: "the office / secretariat",
          defFr: "Le bureau pour les papiers des étudiants.",
          pos: "nom"
        },
        {
          fr: "une carte étudiante",
          darija: "carte étudiante",
          english: "a student card",
          defFr: "La carte qui dit : je suis étudiant ici.",
          pos: "nom"
        },
        {
          fr: "un emploi du temps",
          darija: "emploi du temps / jadwal",
          english: "a timetable",
          defFr: "Les cours, les jours et les heures.",
          pos: "nom"
        },
        {
          fr: "un diplôme",
          darija: "diplôme / chahada",
          english: "a diploma",
          defFr: "Le papier de la fin des études.",
          pos: "nom"
        },
        {
          fr: "un dossier",
          darija: "dossier / milaf",
          english: "a file",
          defFr: "Tous les papiers ensemble.",
          pos: "nom"
        },
        {
          fr: "une salle",
          darija: "salle / 9a3a",
          english: "a room / classroom",
          defFr: "La pièce où on fait le cours.",
          pos: "nom"
        },
        {
          fr: "s'inscrire",
          darija: "ytsajjel",
          english: "to register",
          defFr: "Donner son nom pour entrer à l'université.",
          pos: "verbe"
        },
        {
          fr: "vérifier",
          darija: "yvérifi / yt7a99e9",
          english: "to check",
          defFr: "Regarder si tout est correct.",
          pos: "verbe"
        },
        {
          fr: "complet",
          darija: "kamel",
          english: "complete",
          defFr: "Il ne manque rien.",
          pos: "adjectif"
        },
        {
          fr: "officiel",
          darija: "officiel / rasmi",
          english: "official",
          defFr: "Vrai et reconnu par l'université.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Je viens pour + nom : je viens pour mon inscription",
        note: {
          darija: "'Je viens pour' + sabab: je viens pour mon inscription / pour un rendez-vous. Phrase dyal admin sahla.",
          english: "'Je viens pour' + reason: je viens pour mon inscription. A simple admin sentence.",
          francais: "« Je viens pour » + raison : je viens pour mon inscription."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "arrive",
          tense: "present",
          infinitive: "arriver",
          person: "il"
        },
        {
          form: "entre",
          tense: "present",
          infinitive: "entrer",
          person: "il"
        },
        {
          form: "regardait",
          tense: "imparfait",
          infinitive: "regarder",
          person: "il"
        },
        {
          form: "rêvait",
          tense: "imparfait",
          infinitive: "rêver",
          person: "il"
        },
        {
          form: "étudiait",
          tense: "imparfait",
          infinitive: "étudier",
          person: "elle"
        },
        {
          form: "a préparé",
          tense: "passeCompose",
          infinitive: "préparer",
          person: "il"
        },
        {
          form: "a vérifié",
          tense: "passeCompose",
          infinitive: "vérifier",
          person: "elle"
        },
        {
          form: "a reçu",
          tense: "passeCompose",
          infinitive: "recevoir",
          person: "il"
        },
        {
          form: "a noté",
          tense: "passeCompose",
          infinitive: "noter",
          person: "il"
        },
        {
          form: "commencera",
          tense: "futurSimple",
          infinitive: "commencer",
          person: "il"
        },
        {
          form: "appellera",
          tense: "futurSimple",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "sera prête",
          tense: "futurSimple",
          infinitive: "être",
          person: "elle"
        }
      ],
      expressions: [
        {
          text: "carte étudiante",
          darija: "carte dyal étudiant",
          english: "student card",
          defFr: "La carte officielle de l'étudiant."
        },
        {
          text: "emploi du temps",
          darija: "jadwal dyal cours",
          english: "timetable",
          defFr: "Les jours et heures des cours."
        },
        {
          text: "bonne rentrée",
          darija: "bonne rentrée / bidayat sana zwina",
          english: "happy start of term",
          defFr: "On dit ça en septembre, au début des cours."
        }
      ],
      extension: {
        line: "L'inscription terminée, Amine ressentait à la fois de la fierté et une légère appréhension.",
        question: "Quels sentiments a Amine après l'inscription ?",
        answerHint: {
          darija: "Fierté w chwiya dyal khawf.",
          english: "Pride and a little apprehension.",
          francais: "De la fierté et un peu d'appréhension."
        }
      }
    },
    {
      id: "etudiant-cours-projet-dev",
      seasonId: "saison-etudiant",
      n: 2,
      titleFr: "Cours et projet dev",
      titleDarija: "Cours w projet dev",
      titleEn: "Classes and dev project",
      emoji: "💻",
      scene: {
        darija: "Projet dev en groupe m3a Khaoula: app l ta3lim lfrançais, w mots à l'envers.",
        english: "Group dev project with Khaoula: a French-learning app, and upside-down words.",
        francais: "Projet dev en groupe avec Khaoula : une app pour apprendre le français, mots à l'envers."
      },
      paragraphs: [
        "En octobre, Amine suit un cours de développement web. Avant, il codait seul dans sa chambre, le soir. Maintenant, il travaille en groupe avec Khaoula et deux autres étudiants. Leur projet : créer une petite application pour apprendre le français avec des histoires drôles.",
        "Chaque semaine, ils ont partagé le travail : Khaoula a dessiné les écrans, Amine a codé les pages, et les autres ont écrit les textes. Un jour, l'application a affiché tous les mots à l'envers. Ils ont ri pendant dix minutes avant de corriger le code.",
        "Le professeur a regardé leur travail et il a dit : « C'est créatif, continuez comme ça. » La semaine prochaine, ils présenteront le projet devant la classe. Amine préparera sa partie ce week-end, et il expliquera chaque écran lentement, avec des exemples simples. Il est un peu stressé, mais aussi très motivé."
      ],
      dialogue: [
        {
          speaker: "Khaoula",
          formal: "Amine, tu as fini la page des histoires, ou pas encore ?",
          oral: "Amine, t'as fini la page des histoires ou pas encore ?",
          darija: "Amine, saliti page dyal les histoires wla mazal ?",
          english: "Amine, have you finished the stories page, or not yet?",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        },
        {
          speaker: "Amine",
          formal: "Presque, je corrige les boutons et je te montre le résultat.",
          oral: "Presque, je corrige les boutons et je te montre, tu vas voir.",
          darija: "9rib, kansalla7 les boutons w ghadi nwerrik résultat.",
          english: "Almost, I'm fixing the buttons and I'll show you the result.",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        },
        {
          speaker: "Khaoula",
          formal: "Super. Demain, nous présenterons le projet ensemble en classe.",
          oral: "Super ! Demain, on présente le projet ensemble en classe.",
          darija: "Super. Ghadda ghadi n9edmou projet bjuj f classe.",
          english: "Great. Tomorrow we'll present the project together in class.",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, je préparerai les exemples et tu parleras du design.",
          oral: "D'accord, je prépare les exemples et toi, tu parles du design.",
          darija: "D'accord, ghadi nwejed les exemples w nti ghadi tehder 3la design.",
          english: "OK, I'll prepare the examples and you'll talk about the design.",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Ton groupe n'est pas d'accord sur le design. Tu fais quoi ?",
          prompt: {
            darija: "Groupe ma mettafe9ch 3la design. Chno tdir ?",
            english: "Your group disagrees on the design. What do you do?",
            francais: "Ton groupe n'est pas d'accord sur le design. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je propose : « On essaie les deux idées et on choisit ensemble. »",
              outcome: {
                darija: "Hel dyal équipe, bla sda3.",
                english: "A team solution, no fight.",
                francais: "Une solution d'équipe, sans dispute."
              },
              good: true
            },
            {
              text: "Je change tout le design tout seul la nuit.",
              outcome: {
                darija: "Groupe ghadi yt9elle9.",
                english: "The group will be annoyed.",
                francais: "Le groupe sera énervé."
              }
            },
            {
              text: "Je quitte le groupe sans un mot.",
              outcome: {
                darija: "Ma ymkench, projet dyal jma3a.",
                english: "Not possible, it's a group project.",
                francais: "Ce n'est pas possible, c'est un projet de groupe."
              }
            }
          ]
        },
        {
          promptFr: "Tu ne comprends pas une partie du cours. Tu fais quoi ?",
          prompt: {
            darija: "Ma fhemti partie mn cours. Chno tdir ?",
            english: "You don't understand part of the class. What do you do?",
            francais: "Tu ne comprends pas une partie du cours. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je demande au professeur après le cours, poliment.",
              outcome: {
                darija: "Prof kay3awen ila seweltih b adab.",
                english: "The teacher helps if you ask politely.",
                francais: "Le prof aide si tu demandes poliment."
              },
              good: true
            },
            {
              text: "Je copie le code d'un ami sans comprendre.",
              outcome: {
                darija: "Ma ghadi tt3allem walo.",
                english: "You won't learn anything.",
                francais: "Tu n'apprendras rien."
              }
            },
            {
              text: "Je dors pendant le cours.",
              outcome: {
                darija: "Ghadi yfoutek bezzaf.",
                english: "You'll miss a lot.",
                francais: "Tu vas manquer beaucoup de choses."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Khaoula",
        npcLine: "Alors, on présente quoi demain exactement ?",
        prompt: {
          darija: "Jawb Khaoula b tu: goul belli saliti page dyal histoires, ghadi twejed les exemples, w ghadi t9edmou projet bjuj.",
          english: "Answer Khaoula with tu: you finished the stories page, you'll prepare examples, you'll present together.",
          francais: "Réponds à Khaoula avec tu : page des histoires finie, exemples à préparer, présentation ensemble."
        },
        keywordGroups: [
          [
            "page",
            "histoires"
          ],
          [
            "exemples",
            "exemple"
          ],
          [
            "presente",
            "presentation",
            "projet"
          ],
          [
            "ensemble",
            "classe"
          ]
        ],
        tenseMarkers: [
          "ai fini",
          "je preparerai",
          "demain"
        ],
        polite: "tu",
        modelFormal: "J'ai fini la page des histoires. Je préparerai les exemples ce soir, et demain nous présenterons le projet ensemble en classe.",
        modelOral: "J'ai fini la page des histoires. Je prépare les exemples ce soir, et demain on présente ensemble, t'inquiète.",
        correction: {
          darija: "M3a sahbek: tu, oral sahal, walakin phrases wadhin 3la lkhedma.",
          english: "With a friend: tu, easy oral style, but clear sentences about work.",
          francais: "Avec une amie : tu, style oral facile, phrases claires sur le travail."
        }
      },
      questions: [
        {
          q: "Quel cours Amine suit en octobre ?",
          options: [
            "Développement web",
            "Cuisine",
            "Histoire de France"
          ],
          answer: 0,
          whyDarija: "\"Un cours de développement web\".",
          whyEn: "\"Un cours de développement web\"."
        },
        {
          q: "Qu'est-ce que le groupe crée ?",
          options: [
            "Un jeu vidéo de foot",
            "Une application pour apprendre le français",
            "Un site de restaurant"
          ],
          answer: 1,
          whyDarija: "App l ta3lim lfrançais b histoires drôles.",
          whyEn: "An app to learn French with funny stories."
        },
        {
          q: "Qu'est-ce que Khaoula a fait dans le projet ?",
          options: [
            "Elle a dessiné les écrans",
            "Elle a codé les pages",
            "Elle a écrit les textes"
          ],
          answer: 0,
          whyDarija: "\"Khaoula a dessiné les écrans\".",
          whyEn: "\"Khaoula a dessiné les écrans\"."
        },
        {
          q: "Qu'est-ce qui a fait rire le groupe ?",
          options: [
            "Les mots affichés à l'envers",
            "Un chat sur le clavier",
            "Le professeur qui danse"
          ],
          answer: 0,
          whyDarija: "Les mots tbano à l'envers f app.",
          whyEn: "The words appeared upside down in the app."
        }
      ],
      keyPhrases: [
        {
          fr: "Je travaille en groupe avec Khaoula.",
          oral: "Je bosse en groupe avec Khaoula.",
          darija: "Kankhdem f groupe m3a Khaoula.",
          english: "I work in a group with Khaoula."
        },
        {
          fr: "Tu as fini ta partie ?",
          oral: "T'as fini ta partie ?",
          darija: "Saliti partie dyalek ?",
          english: "Have you finished your part?"
        },
        {
          fr: "Je te montre le résultat.",
          oral: "Je te montre, tu vas voir.",
          darija: "Ghadi nwerrik résultat.",
          english: "I'll show you the result."
        },
        {
          fr: "Nous présenterons le projet demain.",
          oral: "Demain, on présente le projet.",
          darija: "Ghadda ghadi n9edmou projet.",
          english: "We'll present the project tomorrow."
        },
        {
          fr: "Je préparerai les exemples ce soir.",
          oral: "Je prépare les exemples ce soir.",
          darija: "Ghadi nwejed les exemples lila.",
          english: "I'll prepare the examples tonight."
        },
        {
          fr: "Continuez comme ça, c'est créatif !",
          oral: "Continuez comme ça, c'est top !",
          darija: "Kemlou hakda, créatif !",
          english: "Keep going like that, it's creative!"
        }
      ],
      vocab: [
        {
          fr: "un cours",
          darija: "cours / ders",
          english: "a class / course",
          defFr: "Le moment où le professeur explique.",
          pos: "nom"
        },
        {
          fr: "un projet",
          darija: "projet / machrou3",
          english: "a project",
          defFr: "Un travail à créer avec un objectif.",
          pos: "nom"
        },
        {
          fr: "une application",
          darija: "application / app",
          english: "an application / app",
          defFr: "Un programme sur le téléphone ou l'ordinateur.",
          pos: "nom"
        },
        {
          fr: "un écran",
          darija: "écran / chacha",
          english: "a screen",
          defFr: "La partie qu'on regarde sur le téléphone.",
          pos: "nom"
        },
        {
          fr: "un bouton",
          darija: "bouton / zerr",
          english: "a button",
          defFr: "On clique dessus dans une application.",
          pos: "nom"
        },
        {
          fr: "un exemple",
          darija: "exemple / mital",
          english: "an example",
          defFr: "Une chose simple pour expliquer.",
          pos: "nom"
        },
        {
          fr: "coder",
          darija: "ycodi / ykteb code",
          english: "to code",
          defFr: "Écrire le code d'une application.",
          pos: "verbe"
        },
        {
          fr: "présenter",
          darija: "y9eddem",
          english: "to present",
          defFr: "Montrer et expliquer devant la classe.",
          pos: "verbe"
        },
        {
          fr: "partager",
          darija: "y9sem lkhedma",
          english: "to share",
          defFr: "Diviser le travail entre les personnes.",
          pos: "verbe"
        },
        {
          fr: "créatif",
          darija: "créatif / mobdi3",
          english: "creative",
          defFr: "Avec des idées nouvelles et drôles.",
          pos: "adjectif"
        },
        {
          fr: "drôle",
          darija: "drôle / kaydehhek",
          english: "funny",
          defFr: "Qui fait rire.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "On = nous à l'oral : on présente le projet",
        note: {
          darija: "F oral, 'on' = nous: on présente = nous présentons. F écrit formel, sta3mel 'nous'.",
          english: "In spoken French, 'on' = nous: on présente = nous présentons. In formal writing, use 'nous'.",
          francais: "À l'oral, « on » remplace « nous » : on présente le projet."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "suit",
          tense: "present",
          infinitive: "suivre",
          person: "il"
        },
        {
          form: "travaille",
          tense: "present",
          infinitive: "travailler",
          person: "il"
        },
        {
          form: "corrige",
          tense: "present",
          infinitive: "corriger",
          person: "je"
        },
        {
          form: "codait",
          tense: "imparfait",
          infinitive: "coder",
          person: "il"
        },
        {
          form: "ont partagé",
          tense: "passeCompose",
          infinitive: "partager",
          person: "ils"
        },
        {
          form: "a dessiné",
          tense: "passeCompose",
          infinitive: "dessiner",
          person: "elle"
        },
        {
          form: "a codé",
          tense: "passeCompose",
          infinitive: "coder",
          person: "il"
        },
        {
          form: "ont écrit",
          tense: "passeCompose",
          infinitive: "écrire",
          person: "ils"
        },
        {
          form: "ont ri",
          tense: "passeCompose",
          infinitive: "rire",
          person: "ils"
        },
        {
          form: "présenteront",
          tense: "futurSimple",
          infinitive: "présenter",
          person: "ils"
        },
        {
          form: "préparera",
          tense: "futurSimple",
          infinitive: "préparer",
          person: "il"
        },
        {
          form: "expliquera",
          tense: "futurSimple",
          infinitive: "expliquer",
          person: "il"
        },
        {
          form: "parleras",
          tense: "futurSimple",
          infinitive: "parler",
          person: "tu"
        }
      ],
      expressions: [
        {
          text: "en groupe",
          darija: "f groupe / m3a jma3a",
          english: "in a group",
          defFr: "Avec plusieurs personnes ensemble."
        },
        {
          text: "à l'envers",
          darija: "m9loub",
          english: "upside down / backwards",
          defFr: "Le haut en bas, pas dans le bon sens."
        },
        {
          text: "comme ça",
          darija: "hakda",
          english: "like that",
          defFr: "De cette façon, continuez comme ça."
        }
      ],
      extension: {
        line: "Le projet, bien qu'encore imparfait, a convaincu le professeur par son originalité.",
        question: "Pourquoi le professeur aime le projet ?",
        answerHint: {
          darija: "Hit projet original w créatif.",
          english: "Because the project is original and creative.",
          francais: "Parce que le projet est original et créatif."
        }
      }
    },
    {
      id: "etudiant-bug-reunion",
      seasonId: "saison-etudiant",
      n: 3,
      titleFr: "Bug et réunion",
      titleDarija: "Bug w réunion",
      titleEn: "Bug and meeting",
      emoji: "🐛",
      scene: {
        darija: "Bug la veille dyal présentation, virgule zayda, w réunion m3a prof.",
        english: "A bug the night before the presentation, an extra comma, and a meeting with the teacher.",
        francais: "Un bug la veille de la présentation, une virgule en trop, et une réunion avec le prof."
      },
      paragraphs: [
        "La veille de la présentation, Amine teste l'application une dernière fois. Avant, il paniquait vite quand quelque chose ne marchait pas. Ce soir, il respire et il lit le message d'erreur lentement. Le bouton principal ne répond plus, et la réunion avec l'équipe est demain à neuf heures.",
        "Amine a appelé Khaoula en vidéo : « Il y a un bug, regarde l'écran. » Ils ont cherché ensemble pendant une heure. Finalement, Khaoula a trouvé le problème : une petite virgule en trop dans le code. Ils ont corrigé le bug et l'application a marché de nouveau.",
        "Le lendemain, pendant la réunion, Amine a expliqué le problème calmement au professeur. Le professeur a souri : « Un bug, ce n'est pas une catastrophe, c'est une leçon. » Demain, l'équipe testera tout plus tôt, et Amine écrira les erreurs dans un carnet pour apprendre."
      ],
      dialogue: [
        {
          speaker: "Le professeur",
          formal: "Amine, vous pouvez expliquer le problème d'hier soir à l'équipe ?",
          oral: "Amine, tu peux expliquer le problème d'hier soir à l'équipe ?",
          darija: "Amine, t9der tcherra7 mochkil dyal lila l équipe ?",
          english: "Amine, can you explain last night's problem to the team?",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, il y avait un bug à cause d'une virgule dans le code.",
          oral: "Ouais, y'avait un bug à cause d'une virgule dans le code.",
          darija: "Ah, kan bug bsabab virgule f code.",
          english: "Yes, there was a bug because of a comma in the code.",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        },
        {
          speaker: "Le professeur",
          formal: "Et comment avez-vous trouvé la solution, finalement ?",
          oral: "Et vous avez trouvé la solution comment, finalement ?",
          darija: "W kifach l9itou hel, f lekher ?",
          english: "And how did you find the solution, in the end?",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Nous avons cherché ensemble, et demain nous testerons plus tôt.",
          oral: "On a cherché ensemble, et demain on testera plus tôt, promis.",
          darija: "9ellebna bjuj, w ghadda ghadi ntestiw bekri.",
          english: "We searched together, and tomorrow we'll test earlier.",
          register: {
            darija: "M3a prof wla secrétariat: vous, phrase kamla. Oral m3a shab ghir.",
            english: "With a teacher or office staff: vous, full sentence. Oral is for friends.",
            francais: "Avec un prof ou le secrétariat : vous, phrase complète. L'oral, c'est pour les amis."
          }
        }
      ],
      decisions: [
        {
          promptFr: "L'application ne marche plus la veille de la présentation. Tu fais quoi ?",
          prompt: {
            darija: "App ma khdamach la veille dyal présentation. Chno tdir ?",
            english: "The app stops working the night before the presentation. What do you do?",
            francais: "L'application ne marche plus la veille. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je respire, je lis l'erreur et j'appelle un ami de l'équipe.",
              outcome: {
                darija: "Hudou2 + équipe = hel.",
                english: "Calm + team = solution.",
                francais: "Calme + équipe = solution."
              },
              good: true
            },
            {
              text: "Je supprime tout le projet.",
              outcome: {
                darija: "La ! Khedmat simanat ghadi temchi.",
                english: "No! Weeks of work would disappear.",
                francais: "Non ! Des semaines de travail disparaissent."
              }
            },
            {
              text: "Je ne dis rien et je présente une application cassée.",
              outcome: {
                darija: "Goul l équipe bekri, ahsan.",
                english: "Tell the team early, it's better.",
                francais: "Préviens l'équipe tôt, c'est mieux."
              }
            }
          ]
        },
        {
          promptFr: "Le professeur demande ce qui s'est passé. Tu réponds comment ?",
          prompt: {
            darija: "Prof kaysewel chno w9e3. Kifach tjawb ?",
            english: "The teacher asks what happened. How do you answer?",
            francais: "Le professeur demande ce qui s'est passé. Tu réponds comment ?"
          },
          options: [
            {
              text: "J'explique calmement le bug et la solution trouvée.",
              outcome: {
                darija: "Sara7a w hudou2: prof kay7tarem hadchi.",
                english: "Honesty and calm: teachers respect that.",
                francais: "Honnêteté et calme : le prof respecte ça."
              },
              good: true
            },
            {
              text: "Je dis que c'est la faute de Khaoula.",
              outcome: {
                darija: "La, équipe wa7da.",
                english: "No, one team.",
                francais: "Non, une seule équipe."
              }
            },
            {
              text: "Je dis : « Il n'y a jamais eu de bug. »",
              outcome: {
                darija: "Kedba ghadi tbane.",
                english: "The lie will show.",
                francais: "Le mensonge se verra."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Le professeur",
        npcLine: "Amine, qu'est-ce qui s'est passé hier soir avec l'application ?",
        prompt: {
          darija: "Jawb prof b vous: cherra7 belli kan bug bsabab virgule, l9itou hel bjuj, w ghadi ttestiw bekri ghadda.",
          english: "Answer the teacher with vous: explain the comma bug, you found the solution together, you'll test earlier tomorrow.",
          francais: "Réponds au prof avec vous : bug de virgule, solution trouvée ensemble, tests plus tôt demain."
        },
        keywordGroups: [
          [
            "bug"
          ],
          [
            "virgule",
            "code"
          ],
          [
            "trouve",
            "corrige",
            "solution"
          ],
          [
            "demain",
            "tester"
          ]
        ],
        tenseMarkers: [
          "il y avait",
          "avons trouve",
          "nous testerons"
        ],
        polite: "vous",
        modelFormal: "Hier soir, il y avait un bug à cause d'une virgule dans le code. Nous avons trouvé la solution ensemble, et demain nous testerons plus tôt.",
        modelOral: "Hier soir, y'avait un bug, une virgule en trop dans le code. On a trouvé ensemble, et demain on testera plus tôt.",
        correction: {
          darija: "M3a prof: vous, passé l mochkil (il y avait, nous avons trouvé), futur l hel (nous testerons).",
          english: "With a teacher: vous, past for the problem, future for the plan.",
          francais: "Avec un prof : vous, passé pour le problème, futur pour le plan."
        }
      },
      questions: [
        {
          q: "Quand Amine teste l'application ?",
          options: [
            "La veille de la présentation",
            "Un mois avant",
            "Après la présentation"
          ],
          answer: 0,
          whyDarija: "\"La veille de la présentation, Amine teste l'application\".",
          whyEn: "\"La veille de la présentation\"."
        },
        {
          q: "Qu'est-ce qui ne marche plus ?",
          options: [
            "L'écran",
            "Le bouton principal",
            "Le téléphone"
          ],
          answer: 1,
          whyDarija: "\"Le bouton principal ne répond plus\".",
          whyEn: "\"Le bouton principal ne répond plus\"."
        },
        {
          q: "Quelle est la cause du bug ?",
          options: [
            "Une virgule en trop dans le code",
            "Pas d'internet",
            "Un virus"
          ],
          answer: 0,
          whyDarija: "Virgule zayda f code hiya sabab.",
          whyEn: "An extra comma in the code is the cause."
        },
        {
          q: "Qu'est-ce que dit le professeur ?",
          options: [
            "« C'est une catastrophe »",
            "« Un bug, c'est une leçon »",
            "« Recommencez tout »"
          ],
          answer: 1,
          whyDarija: "\"Un bug, ce n'est pas une catastrophe, c'est une leçon\".",
          whyEn: "\"Un bug, ce n'est pas une catastrophe, c'est une leçon\"."
        }
      ],
      keyPhrases: [
        {
          fr: "Il y a un bug dans l'application.",
          oral: "Y'a un bug dans l'app.",
          darija: "Kayn bug f application.",
          english: "There's a bug in the app."
        },
        {
          fr: "Le bouton ne répond plus.",
          oral: "Le bouton répond plus.",
          darija: "Bouton ma kayjawbch.",
          english: "The button doesn't respond anymore."
        },
        {
          fr: "C'est à cause d'une virgule dans le code.",
          oral: "C'est à cause d'une virgule, en fait.",
          darija: "Bsabab virgule f code.",
          english: "It's because of a comma in the code."
        },
        {
          fr: "Nous avons trouvé la solution ensemble.",
          oral: "On a trouvé ensemble.",
          darija: "L9ina hel bjuj.",
          english: "We found the solution together."
        },
        {
          fr: "Demain, nous testerons plus tôt.",
          oral: "Demain, on testera plus tôt.",
          darija: "Ghadda ghadi ntestiw bekri.",
          english: "Tomorrow we'll test earlier."
        },
        {
          fr: "Un bug, ce n'est pas une catastrophe.",
          oral: "Un bug, c'est pas une catastrophe.",
          darija: "Bug machi karitha.",
          english: "A bug is not a disaster."
        }
      ],
      vocab: [
        {
          fr: "un bug",
          darija: "bug / khalal f code",
          english: "a bug",
          defFr: "Un problème dans le code d'une application.",
          pos: "nom"
        },
        {
          fr: "une réunion",
          darija: "réunion / ijtima3",
          english: "a meeting",
          defFr: "Un moment pour parler ensemble du projet.",
          pos: "nom"
        },
        {
          fr: "une virgule",
          darija: "virgule / fasila",
          english: "a comma",
          defFr: "Le petit signe , dans un texte ou du code.",
          pos: "nom"
        },
        {
          fr: "une erreur",
          darija: "erreur / ghalta",
          english: "an error",
          defFr: "Quand quelque chose n'est pas correct.",
          pos: "nom"
        },
        {
          fr: "une solution",
          darija: "solution / hel",
          english: "a solution",
          defFr: "La réponse à un problème.",
          pos: "nom"
        },
        {
          fr: "un carnet",
          darija: "carnet / daftar sghir",
          english: "a notebook",
          defFr: "Un petit cahier pour écrire les notes.",
          pos: "nom"
        },
        {
          fr: "tester",
          darija: "ytesti / yjarreb",
          english: "to test",
          defFr: "Essayer l'application pour voir si ça marche.",
          pos: "verbe"
        },
        {
          fr: "paniquer",
          darija: "ypaniki / ykhaf bezzaf",
          english: "to panic",
          defFr: "Avoir très peur, sans réfléchir.",
          pos: "verbe"
        },
        {
          fr: "marcher",
          darija: "ykhdem (app katkh dem)",
          english: "to work (app)",
          defFr: "L'application marche = elle fonctionne.",
          pos: "verbe"
        },
        {
          fr: "principal",
          darija: "principal / asasi",
          english: "main",
          defFr: "Le plus important.",
          pos: "adjectif"
        },
        {
          fr: "finalement",
          darija: "f lekher",
          english: "finally",
          defFr: "À la fin, après beaucoup de temps.",
          pos: "adverbe"
        }
      ],
      grammar: {
        title: "À cause de + nom : à cause d'une virgule",
        note: {
          darija: "'À cause de' kaycherra7 sabab: à cause d'une virgule, à cause du retard.",
          english: "'À cause de' explains the reason: à cause d'une virgule, à cause du retard.",
          francais: "« À cause de » explique la raison : à cause d'une virgule."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "teste",
          tense: "present",
          infinitive: "tester",
          person: "il"
        },
        {
          form: "respire",
          tense: "present",
          infinitive: "respirer",
          person: "il"
        },
        {
          form: "lit",
          tense: "present",
          infinitive: "lire",
          person: "il"
        },
        {
          form: "paniquait",
          tense: "imparfait",
          infinitive: "paniquer",
          person: "il"
        },
        {
          form: "marchait",
          tense: "imparfait",
          infinitive: "marcher",
          person: "ça"
        },
        {
          form: "il y avait",
          tense: "imparfait",
          infinitive: "avoir",
          person: "il"
        },
        {
          form: "a appelé",
          tense: "passeCompose",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "ont cherché",
          tense: "passeCompose",
          infinitive: "chercher",
          person: "ils"
        },
        {
          form: "a trouvé",
          tense: "passeCompose",
          infinitive: "trouver",
          person: "elle"
        },
        {
          form: "ont corrigé",
          tense: "passeCompose",
          infinitive: "corriger",
          person: "ils"
        },
        {
          form: "a expliqué",
          tense: "passeCompose",
          infinitive: "expliquer",
          person: "il"
        },
        {
          form: "testera",
          tense: "futurSimple",
          infinitive: "tester",
          person: "elle"
        },
        {
          form: "écrira",
          tense: "futurSimple",
          infinitive: "écrire",
          person: "il"
        },
        {
          form: "testerons",
          tense: "futurSimple",
          infinitive: "tester",
          person: "nous"
        }
      ],
      expressions: [
        {
          text: "la veille",
          darija: "nhar 9bel / la veille",
          english: "the day before",
          defFr: "Le jour juste avant un événement."
        },
        {
          text: "en trop",
          darija: "zayed",
          english: "extra / too much",
          defFr: "Plus que nécessaire : une virgule en trop."
        },
        {
          text: "de nouveau",
          darija: "men jdid",
          english: "again",
          defFr: "Encore une fois, comme avant."
        }
      ],
      extension: {
        line: "Le bug, aussi petit soit-il, a failli compromettre toute la présentation.",
        question: "Le bug était grand ou petit ?",
        answerHint: {
          darija: "Kan sghir: ghir virgule wa7da.",
          english: "It was small: just one comma.",
          francais: "Il était petit : juste une virgule."
        }
      }
    },
    {
      id: "etudiant-logement-proprio",
      seasonId: "saison-etudiant",
      n: 4,
      titleFr: "Logement : le propriétaire",
      titleDarija: "Logement: proprio",
      titleEn: "Housing: the landlord",
      emoji: "🏠",
      scene: {
        darija: "Fuite f cuisine, appel poli l proprio, w blague dyal Khaoula 3la piscine.",
        english: "A kitchen leak, a polite call to the landlord, and Khaoula's pool joke.",
        francais: "Une fuite dans la cuisine, un appel poli au proprio, et la blague piscine de Khaoula."
      },
      paragraphs: [
        "En novembre, Amine rentre dans sa chambre et il voit de l'eau sous l'évier. Avant, il habitait chez un ami et il ne payait pas de loyer. Maintenant, il a son propre studio, mais la fuite grandit. Il met une bassine sous le tuyau et il prend une photo.",
        "Amine a appelé le propriétaire poliment : « Bonjour monsieur, excusez-moi de vous déranger, il y a une fuite dans la cuisine. » Le propriétaire a écouté et il a promis d'envoyer un plombier. Khaoula a plaisanté : « Ton studio devient une piscine, invitation quand ? »",
        "Le plombier est venu le lendemain et il a réparé le tuyau en trente minutes. Amine a payé son loyer le jour même, avec un message de remerciement. Le propriétaire a répondu gentiment. Demain, Amine achètera une petite plante pour fêter sa cuisine enfin sèche."
      ],
      dialogue: [
        {
          speaker: "Amine",
          formal: "Bonjour monsieur, excusez-moi, il y a une fuite sous l'évier.",
          oral: "Bonjour monsieur, excusez-moi, y'a une fuite sous l'évier.",
          darija: "Salam monsieur, sme7 liya, kayn fuite te7t évier.",
          english: "Hello sir, excuse me, there's a leak under the sink.",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        },
        {
          speaker: "Le propriétaire",
          formal: "Merci de m'avoir appelé. Le plombier viendra demain matin à dix heures.",
          oral: "Merci de m'avoir appelé. Le plombier viendra demain à dix heures.",
          darija: "Choukran 3la l'appel. Plombier ghadi yji ghadda f l3echra.",
          english: "Thank you for calling me. The plumber will come tomorrow at ten.",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        },
        {
          speaker: "Amine",
          formal: "C'est parfait, je serai à la maison. Merci pour votre aide.",
          oral: "Parfait, je serai là. Merci pour votre aide !",
          darija: "Parfait, ghadi nkoun f dar. Choukran 3la l'aide dyalek.",
          english: "Perfect, I'll be home. Thank you for your help.",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        },
        {
          speaker: "Le propriétaire",
          formal: "Avec plaisir. Et votre loyer de novembre est bien arrivé, merci.",
          oral: "Avec plaisir. Et votre loyer de novembre, il est bien arrivé, merci.",
          darija: "B kol farah. W loyer dyal novembre wsel, choukran.",
          english: "With pleasure. And your November rent arrived safely, thank you.",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Il y a une fuite dans ta cuisine. Tu fais quoi d'abord ?",
          prompt: {
            darija: "Kayn fuite f cuisine dyalek. Chno tdir awel ?",
            english: "There's a leak in your kitchen. What do you do first?",
            francais: "Il y a une fuite dans ta cuisine. Tu fais quoi d'abord ?"
          },
          options: [
            {
              text: "Je mets une bassine, je prends une photo et j'appelle le propriétaire.",
              outcome: {
                darija: "Hel sahih: thami dar w t3lem proprio.",
                english: "Right: protect the home and inform the landlord.",
                francais: "Correct : protéger le logement et prévenir le proprio."
              },
              good: true
            },
            {
              text: "Je ne dis rien pendant un mois.",
              outcome: {
                darija: "Lma ghadi ykber w mochkil ghadi ykber.",
                english: "The water and the problem will grow.",
                francais: "L'eau et le problème vont grandir."
              }
            },
            {
              text: "Je répare le tuyau tout seul sans savoir.",
              outcome: {
                darija: "Y9der ykoun akbar mochkil.",
                english: "It could become a bigger problem.",
                francais: "Ça peut devenir un plus gros problème."
              }
            }
          ]
        },
        {
          promptFr: "Le propriétaire envoie le plombier demain. Tu réponds comment ?",
          prompt: {
            darija: "Proprio ghadi ysifet plombier ghadda. Kifach tjawb ?",
            english: "The landlord sends the plumber tomorrow. How do you answer?",
            francais: "Le propriétaire envoie le plombier demain. Tu réponds comment ?"
          },
          options: [
            {
              text: "« C'est parfait, je serai à la maison. Merci pour votre aide. »",
              outcome: {
                darija: "Poli w wadah 3la wa9t.",
                english: "Polite and clear about time.",
                francais: "Poli et clair sur l'heure."
              },
              good: true
            },
            {
              text: "« Demain ? C'est trop tard, venez maintenant ! »",
              outcome: {
                darija: "Ma polite ch, proprio kay3awnek.",
                english: "Not polite, the landlord is helping you.",
                francais: "Pas poli, le proprio t'aide."
              }
            },
            {
              text: "Tu raccroches sans répondre.",
              outcome: {
                darija: "Khassek t2akked rendez-vous.",
                english: "You must confirm the appointment.",
                francais: "Il faut confirmer le rendez-vous."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Le propriétaire",
        npcLine: "Allô, bonjour, c'est le propriétaire. Tout va bien ?",
        prompt: {
          darija: "Jawb proprio b vous: t2ssef 3la dérangement, cherra7 fuite te7t évier, w sewel wach y9der ysifet plombier.",
          english: "Answer the landlord with vous: apologise for disturbing, explain the leak under the sink, ask if he can send a plumber.",
          francais: "Réponds au proprio avec vous : excuse pour le dérangement, fuite sous l'évier, demande un plombier."
        },
        keywordGroups: [
          [
            "excusez",
            "desole",
            "deranger"
          ],
          [
            "fuite"
          ],
          [
            "evier",
            "cuisine"
          ],
          [
            "plombier",
            "reparer",
            "reparation"
          ]
        ],
        tenseMarkers: [
          "il y a",
          "vous pouvez",
          "demain"
        ],
        polite: "vous",
        modelFormal: "Bonjour monsieur, excusez-moi de vous déranger. Il y a une fuite sous l'évier de la cuisine. Vous pouvez envoyer un plombier, s'il vous plaît ?",
        modelOral: "Bonjour monsieur, désolé de vous déranger. Y'a une fuite sous l'évier. Vous pouvez envoyer un plombier ?",
        correction: {
          darija: "M3a proprio: vous + 'excusez-moi de vous déranger' hiya phrase polie bezzaf.",
          english: "With a landlord: vous + 'excusez-moi de vous déranger' is very polite.",
          francais: "Avec un proprio : vous, « excusez-moi de vous déranger » est très poli."
        }
      },
      questions: [
        {
          q: "Qu'est-ce qu'Amine voit sous l'évier ?",
          options: [
            "De l'eau",
            "Un chat",
            "Des livres"
          ],
          answer: 0,
          whyDarija: "\"Il voit de l'eau sous l'évier\".",
          whyEn: "\"Il voit de l'eau sous l'évier\"."
        },
        {
          q: "Avant, où habitait Amine ?",
          options: [
            "Chez un ami",
            "Dans un hôtel",
            "Chez Khaoula"
          ],
          answer: 0,
          whyDarija: "\"Avant, il habitait chez un ami\".",
          whyEn: "\"Avant, il habitait chez un ami\"."
        },
        {
          q: "Qui répare le tuyau ?",
          options: [
            "Amine",
            "Le plombier",
            "Khaoula"
          ],
          answer: 1,
          whyDarija: "\"Le plombier est venu... il a réparé le tuyau\".",
          whyEn: "\"Le plombier est venu... il a réparé le tuyau\"."
        },
        {
          q: "Qu'est-ce qu'Amine achètera demain ?",
          options: [
            "Une piscine",
            "Une petite plante",
            "Un nouveau studio"
          ],
          answer: 1,
          whyDarija: "\"Il achètera une petite plante\".",
          whyEn: "\"Il achètera une petite plante\"."
        }
      ],
      keyPhrases: [
        {
          fr: "Excusez-moi de vous déranger.",
          oral: "Désolé de vous déranger.",
          darija: "Sme7 liya 3la dérangement.",
          english: "Sorry to disturb you."
        },
        {
          fr: "Il y a une fuite sous l'évier.",
          oral: "Y'a une fuite sous l'évier.",
          darija: "Kayn fuite te7t évier.",
          english: "There's a leak under the sink."
        },
        {
          fr: "Vous pouvez envoyer un plombier, s'il vous plaît ?",
          oral: "Vous pouvez envoyer un plombier ?",
          darija: "T9der tsifet plombier, 3afak ?",
          english: "Can you send a plumber, please?"
        },
        {
          fr: "Je serai à la maison demain matin.",
          oral: "Je serai là demain matin.",
          darija: "Ghadi nkoun f dar ghadda sbah.",
          english: "I'll be home tomorrow morning."
        },
        {
          fr: "J'ai payé le loyer aujourd'hui.",
          oral: "Le loyer, c'est payé aujourd'hui.",
          darija: "Khellest loyer lyoum.",
          english: "I paid the rent today."
        },
        {
          fr: "Merci pour votre aide.",
          oral: "Merci beaucoup pour votre aide.",
          darija: "Choukran 3la l'aide dyalek.",
          english: "Thank you for your help."
        }
      ],
      vocab: [
        {
          fr: "un loyer",
          darija: "loyer / kira",
          english: "rent",
          defFr: "L'argent qu'on paie chaque mois pour le logement.",
          pos: "nom"
        },
        {
          fr: "un propriétaire",
          darija: "proprio / moul dar",
          english: "a landlord",
          defFr: "La personne qui possède le logement.",
          pos: "nom"
        },
        {
          fr: "une fuite",
          darija: "fuite / tsarrob dyal lma",
          english: "a leak",
          defFr: "L'eau qui sort d'un tuyau cassé.",
          pos: "nom"
        },
        {
          fr: "un évier",
          darija: "évier / lavabo dyal cuisine",
          english: "a sink",
          defFr: "Dans la cuisine, pour laver la vaisselle.",
          pos: "nom"
        },
        {
          fr: "un tuyau",
          darija: "tuyau / anboub",
          english: "a pipe",
          defFr: "Le tube où l'eau passe.",
          pos: "nom"
        },
        {
          fr: "un plombier",
          darija: "plombier / sabbak",
          english: "a plumber",
          defFr: "La personne qui répare l'eau et les tuyaux.",
          pos: "nom"
        },
        {
          fr: "une bassine",
          darija: "bassine / tacht",
          english: "a basin / bowl",
          defFr: "Un grand bol pour garder l'eau.",
          pos: "nom"
        },
        {
          fr: "réparer",
          darija: "ysalla7 / yrépari",
          english: "to repair",
          defFr: "Remettre quelque chose cassé en bon état.",
          pos: "verbe"
        },
        {
          fr: "payer",
          darija: "ykhelles",
          english: "to pay",
          defFr: "Donner l'argent pour quelque chose.",
          pos: "verbe"
        },
        {
          fr: "déranger",
          darija: "yderanger / yze3ej",
          english: "to disturb",
          defFr: "Excusez-moi de vous déranger = pardon pour l'appel.",
          pos: "verbe"
        },
        {
          fr: "sèche",
          darija: "nachfa",
          english: "dry",
          defFr: "Sans eau, le contraire de mouillée.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Excusez-moi de + infinitif : excusez-moi de vous déranger",
        note: {
          darija: "'Excusez-moi de' + verbe: excusez-moi de vous déranger / de vous appeler tard. Phrase polie l proprio w banque.",
          english: "'Excusez-moi de' + verb: excusez-moi de vous déranger. A polite formula for landlords and banks.",
          francais: "« Excusez-moi de » + infinitif : excusez-moi de vous déranger."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "rentre",
          tense: "present",
          infinitive: "rentrer",
          person: "il"
        },
        {
          form: "voit",
          tense: "present",
          infinitive: "voir",
          person: "il"
        },
        {
          form: "grandit",
          tense: "present",
          infinitive: "grandir",
          person: "elle"
        },
        {
          form: "met",
          tense: "present",
          infinitive: "mettre",
          person: "il"
        },
        {
          form: "habitait",
          tense: "imparfait",
          infinitive: "habiter",
          person: "il"
        },
        {
          form: "payait",
          tense: "imparfait",
          infinitive: "payer",
          person: "il"
        },
        {
          form: "a appelé",
          tense: "passeCompose",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "a promis",
          tense: "passeCompose",
          infinitive: "promettre",
          person: "il"
        },
        {
          form: "est venu",
          tense: "passeCompose",
          infinitive: "venir",
          person: "il"
        },
        {
          form: "a réparé",
          tense: "passeCompose",
          infinitive: "réparer",
          person: "il"
        },
        {
          form: "a payé",
          tense: "passeCompose",
          infinitive: "payer",
          person: "il"
        },
        {
          form: "achètera",
          tense: "futurSimple",
          infinitive: "acheter",
          person: "il"
        },
        {
          form: "viendra",
          tense: "futurSimple",
          infinitive: "venir",
          person: "il"
        },
        {
          form: "je serai",
          tense: "futurSimple",
          infinitive: "être",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "sous l'évier",
          darija: "te7t évier",
          english: "under the sink",
          defFr: "En bas de l'évier de la cuisine."
        },
        {
          text: "le jour même",
          darija: "f nafs nhar",
          english: "the same day",
          defFr: "Ce jour-là, sans attendre demain."
        },
        {
          text: "avec plaisir",
          darija: "b kol farah",
          english: "with pleasure",
          defFr: "Je le fais volontiers, je suis content d'aider."
        }
      ],
      extension: {
        line: "Le propriétaire, prévenu rapidement, a pu faire intervenir un plombier dès le lendemain.",
        question: "Pourquoi le plombier est venu vite ?",
        answerHint: {
          darija: "Hit Amine 3lem proprio b zerba.",
          english: "Because Amine warned the landlord quickly.",
          francais: "Parce qu'Amine a prévenu le proprio rapidement."
        }
      }
    },
    {
      id: "etudiant-banque-rer",
      seasonId: "saison-etudiant",
      n: 5,
      titleFr: "Banque, rendez-vous et RER",
      titleDarija: "Banque, rendez-vous w RER",
      titleEn: "Bank, appointment and RER train",
      emoji: "🚆",
      scene: {
        darija: "Rendez-vous banque l virement, RER retard, w distribution Linkee/COP1.",
        english: "Bank appointment for a transfer, a late RER, and a Linkee/COP1 distribution.",
        francais: "Rendez-vous à la banque pour un virement, RER en retard, distribution Linkee/COP1."
      },
      paragraphs: [
        "En décembre, Amine a un rendez-vous à la banque pour un problème de virement. Avant, il stressait beaucoup pour les papiers et les rendez-vous officiels. Maintenant, il prépare son dossier la veille : carte, contrat et relevé. Il prend le RER tôt pour arriver en avance.",
        "Mais le RER a eu un retard de vingt minutes à cause d'un problème sur la voie. Amine a demandé son chemin à un agent : « Excusez-moi, quel train va vers le centre, s'il vous plaît ? » L'agent a montré le bon quai, et Amine a couru avec son dossier.",
        "À la banque, l'employée a corrigé le virement et elle a expliqué chaque étape lentement. En sortant, Amine a croisé une distribution Linkee près de l'université, comme COP1 pour les étudiants. Il a aidé dix minutes comme bénévole. Demain, il vérifiera son compte, et il gardera ses papiers en ordre."
      ],
      dialogue: [
        {
          speaker: "Amine",
          formal: "Bonjour madame, j'ai rendez-vous pour un problème de virement.",
          oral: "Bonjour madame, j'ai rendez-vous pour un souci de virement.",
          darija: "Salam madame, 3ndi rendez-vous 3la mochkil dyal virement.",
          english: "Hello madam, I have an appointment about a transfer problem.",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        },
        {
          speaker: "L'employée",
          formal: "Bonjour, asseyez-vous. Vous avez votre carte et votre relevé ?",
          oral: "Bonjour, asseyez-vous. T'as ta carte et ton relevé ?",
          darija: "Salam, gles. 3ndek carte w relevé dyalek ?",
          english: "Hello, sit down. Do you have your card and your statement?",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, voici les documents. Le virement partira quand, s'il vous plaît ?",
          oral: "Ouais, voilà les documents. Le virement, il partira quand ?",
          darija: "Ah, ha les documents. Virement ghadi ymchi imta, 3afak ?",
          english: "Yes, here are the documents. When will the transfer go through, please?",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        },
        {
          speaker: "L'employée",
          formal: "Il partira ce soir. Vous recevrez un message de confirmation.",
          oral: "Il partira ce soir, et tu recevras un message de confirmation.",
          darija: "Ghadi ymchi lila. Ghadi ywslek message dyal confirmation.",
          english: "It will go through tonight. You'll receive a confirmation message.",
          register: {
            darija: "M3a proprio wla banque: vous, poli bezzaf, 'excusez-moi', 's'il vous plaît'.",
            english: "With a landlord or the bank: vous, very polite, 'excusez-moi', 's'il vous plaît'.",
            francais: "Avec le proprio ou la banque : vous, très poli, « excusez-moi », « s'il vous plaît »."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Ton RER a vingt minutes de retard et tu as un rendez-vous. Tu fais quoi ?",
          prompt: {
            darija: "RER retard 20 minutes w 3ndek rendez-vous. Chno tdir ?",
            english: "Your RER is 20 minutes late and you have an appointment. What do you do?",
            francais: "Ton RER a vingt minutes de retard, tu as un rendez-vous. Tu fais quoi ?"
          },
          options: [
            {
              text: "Je demande à un agent quel train prendre et je préviens la banque.",
              outcome: {
                darija: "Sewel agent w 3lem banque: hel sahih.",
                english: "Ask an agent and warn the bank: right move.",
                francais: "Demander à un agent et prévenir la banque : correct."
              },
              good: true
            },
            {
              text: "Je rentre à la maison sans prévenir.",
              outcome: {
                darija: "Rendez-vous ghadi ydi3 bla khbar.",
                english: "The appointment is lost without news.",
                francais: "Le rendez-vous est perdu sans prévenir."
              }
            },
            {
              text: "Je cours sur la voie du train.",
              outcome: {
                darija: "Khatar kbir, abadan!",
                english: "Very dangerous, never!",
                francais: "Très dangereux, jamais !"
              }
            }
          ]
        },
        {
          promptFr: "Tu ne comprends pas une étape à la banque. Tu dis quoi ?",
          prompt: {
            darija: "Ma fhemti étape f banque. Chno tgoul ?",
            english: "You don't understand a step at the bank. What do you say?",
            francais: "Tu ne comprends pas une étape à la banque. Tu dis quoi ?"
          },
          options: [
            {
              text: "« Excusez-moi, vous pouvez répéter plus lentement, s'il vous plaît ? »",
              outcome: {
                darija: "Phrase polie w sahla, dima khdama.",
                english: "A polite simple sentence, always works.",
                francais: "Phrase polie et simple, elle marche toujours."
              },
              good: true
            },
            {
              text: "« Oui oui » sans comprendre, et tu signes.",
              outcome: {
                darija: "Khatar: ma tsini walo bla ma tfhem.",
                english: "Risky: never sign without understanding.",
                francais: "Dangereux : ne signe jamais sans comprendre."
              }
            },
            {
              text: "Tu pars en courant de la banque.",
              outcome: {
                darija: "Mochkil ma ghadi ythellch.",
                english: "The problem won't be solved.",
                francais: "Le problème ne sera pas réglé."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "L'employée de banque",
        npcLine: "Bonjour monsieur, je peux vous aider ?",
        prompt: {
          darija: "Jawb employée b vous: goul belli 3ndek rendez-vous, mochkil f virement, 3ndek les documents, w sewel imta ghadi ymchi virement.",
          english: "Answer the bank employee with vous: appointment, transfer problem, you have documents, ask when it will go through.",
          francais: "Réponds à l'employée avec vous : rendez-vous, problème de virement, documents, quand partira le virement ?"
        },
        keywordGroups: [
          [
            "rendez-vous",
            "rendez vous"
          ],
          [
            "virement"
          ],
          [
            "documents",
            "carte",
            "releve"
          ],
          [
            "quand",
            "partira",
            "confirmation"
          ]
        ],
        tenseMarkers: [
          "j'ai rendez-vous",
          "partira quand",
          "voici"
        ],
        polite: "vous",
        modelFormal: "Bonjour madame, j'ai rendez-vous pour un problème de virement. Voici mes documents. Le virement partira quand, s'il vous plaît ?",
        modelOral: "Bonjour madame, j'ai rendez-vous pour un souci de virement. Voilà mes documents. Il partira quand, le virement ?",
        correction: {
          darija: "F banque: vous, 'j'ai rendez-vous pour...' w 'voici mes documents'.",
          english: "At the bank: vous, 'j'ai rendez-vous pour...' and 'voici mes documents'.",
          francais: "À la banque : vous, « j'ai rendez-vous pour... », « voici mes documents »."
        }
      },
      questions: [
        {
          q: "Pourquoi Amine va à la banque ?",
          options: [
            "Pour un problème de virement",
            "Pour ouvrir un restaurant",
            "Pour acheter un train"
          ],
          answer: 0,
          whyDarija: "\"Un rendez-vous à la banque pour un problème de virement\".",
          whyEn: "\"Un rendez-vous à la banque pour un problème de virement\"."
        },
        {
          q: "Combien de retard a le RER ?",
          options: [
            "Cinq minutes",
            "Vingt minutes",
            "Deux heures"
          ],
          answer: 1,
          whyDarija: "\"Un retard de vingt minutes\".",
          whyEn: "\"Un retard de vingt minutes\"."
        },
        {
          q: "À qui Amine demande son chemin ?",
          options: [
            "À Khaoula",
            "À un agent",
            "À l'employée de banque"
          ],
          answer: 1,
          whyDarija: "\"Il a demandé son chemin à un agent\".",
          whyEn: "\"Il a demandé son chemin à un agent\"."
        },
        {
          q: "Qu'est-ce qu'Amine fait après la banque ?",
          options: [
            "Il aide à une distribution Linkee",
            "Il dort dans le RER",
            "Il achète un studio"
          ],
          answer: 0,
          whyDarija: "3awen 10 minutes comme bénévole f distribution Linkee.",
          whyEn: "He helped 10 minutes as a volunteer at a Linkee distribution."
        }
      ],
      keyPhrases: [
        {
          fr: "J'ai rendez-vous pour un problème de virement.",
          oral: "J'ai rendez-vous pour un souci de virement.",
          darija: "3ndi rendez-vous 3la mochkil dyal virement.",
          english: "I have an appointment about a transfer problem."
        },
        {
          fr: "Voici ma carte et mon relevé.",
          oral: "Voilà ma carte et mon relevé.",
          darija: "Ha carte w relevé dyali.",
          english: "Here is my card and my statement."
        },
        {
          fr: "Le virement partira quand, s'il vous plaît ?",
          oral: "Le virement, il partira quand ?",
          darija: "Virement ghadi ymchi imta, 3afak ?",
          english: "When will the transfer go through, please?"
        },
        {
          fr: "Excusez-moi, quel train va vers le centre ?",
          oral: "Pardon, quel train pour le centre ?",
          darija: "Sme7 liya, anaho train kaymchi l centre ?",
          english: "Excuse me, which train goes to the centre?"
        },
        {
          fr: "Le RER a vingt minutes de retard.",
          oral: "Le RER a vingt minutes de retard, là.",
          darija: "RER retard b 20 minutes.",
          english: "The RER is twenty minutes late."
        },
        {
          fr: "Vous pouvez répéter plus lentement, s'il vous plaît ?",
          oral: "Vous pouvez répéter doucement, s'il vous plaît ?",
          darija: "T9der t3awed b chwiya, 3afak ?",
          english: "Can you repeat more slowly, please?"
        }
      ],
      vocab: [
        {
          fr: "un virement",
          darija: "virement / tahwil",
          english: "a bank transfer",
          defFr: "Envoyer de l'argent d'un compte à un autre.",
          pos: "nom"
        },
        {
          fr: "un rendez-vous",
          darija: "rendez-vous / maw3id",
          english: "an appointment",
          defFr: "Un jour et une heure pour rencontrer quelqu'un.",
          pos: "nom"
        },
        {
          fr: "un relevé",
          darija: "relevé / kashf hisab",
          english: "a bank statement",
          defFr: "Le papier avec l'argent du compte.",
          pos: "nom"
        },
        {
          fr: "un compte",
          darija: "compte / hisab",
          english: "an account",
          defFr: "L'endroit de ton argent à la banque.",
          pos: "nom"
        },
        {
          fr: "un quai",
          darija: "quai / rassif dyal train",
          english: "a platform",
          defFr: "L'endroit où on attend le train.",
          pos: "nom"
        },
        {
          fr: "une voie",
          darija: "voie / tri9 dyal train",
          english: "a track",
          defFr: "Le chemin du train.",
          pos: "nom"
        },
        {
          fr: "une distribution",
          darija: "distribution / tawzi3",
          english: "a distribution",
          defFr: "Donner de la nourriture aux étudiants, comme Linkee et COP1.",
          pos: "nom"
        },
        {
          fr: "un bénévole",
          darija: "bénévole / moutatawwi3",
          english: "a volunteer",
          defFr: "Une personne qui aide sans salaire.",
          pos: "nom"
        },
        {
          fr: "préparer",
          darija: "ywejed",
          english: "to prepare",
          defFr: "Mettre les papiers prêts avant le rendez-vous.",
          pos: "verbe"
        },
        {
          fr: "croiser",
          darija: "ytsadef m3a / yl9a f tri9",
          english: "to come across",
          defFr: "Rencontrer par hasard dans la rue.",
          pos: "verbe"
        },
        {
          fr: "officiel",
          darija: "officiel / rasmi",
          english: "official",
          defFr: "Important et sérieux, comme un rendez-vous.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Quel train va vers... ? Demander son chemin",
        note: {
          darija: "'Quel train va vers le centre ?' + 's'il vous plaît': phrase dyal transport sahla w polie.",
          english: "'Quel train va vers le centre ?' + 's'il vous plaît': an easy polite transport question.",
          francais: "« Quel train va vers le centre, s'il vous plaît ? » pour demander son chemin."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "a un rendez-vous",
          tense: "present",
          infinitive: "avoir",
          person: "il"
        },
        {
          form: "prépare",
          tense: "present",
          infinitive: "préparer",
          person: "il"
        },
        {
          form: "prend",
          tense: "present",
          infinitive: "prendre",
          person: "il"
        },
        {
          form: "stressait",
          tense: "imparfait",
          infinitive: "stresser",
          person: "il"
        },
        {
          form: "a eu",
          tense: "passeCompose",
          infinitive: "avoir",
          person: "il"
        },
        {
          form: "a demandé",
          tense: "passeCompose",
          infinitive: "demander",
          person: "il"
        },
        {
          form: "a montré",
          tense: "passeCompose",
          infinitive: "montrer",
          person: "il"
        },
        {
          form: "a couru",
          tense: "passeCompose",
          infinitive: "courir",
          person: "il"
        },
        {
          form: "a corrigé",
          tense: "passeCompose",
          infinitive: "corriger",
          person: "elle"
        },
        {
          form: "a aidé",
          tense: "passeCompose",
          infinitive: "aider",
          person: "il"
        },
        {
          form: "vérifiera",
          tense: "futurSimple",
          infinitive: "vérifier",
          person: "il"
        },
        {
          form: "gardera",
          tense: "futurSimple",
          infinitive: "garder",
          person: "il"
        },
        {
          form: "partira",
          tense: "futurSimple",
          infinitive: "partir",
          person: "il"
        },
        {
          form: "recevrez",
          tense: "futurSimple",
          infinitive: "recevoir",
          person: "vous"
        }
      ],
      expressions: [
        {
          text: "en avance",
          darija: "bekri / 9bel lwa9t",
          english: "early / in advance",
          defFr: "Avant l'heure prévue."
        },
        {
          text: "demandé son chemin",
          darija: "sewel 3la tri9",
          english: "asked for directions",
          defFr: "Demander : c'est où, s'il vous plaît ?"
        },
        {
          text: "en ordre",
          darija: "mretteb / f nidam",
          english: "in order",
          defFr: "Bien rangé, chaque papier à sa place."
        }
      ],
      extension: {
        line: "Malgré le retard du RER, Amine est arrivé à temps grâce à l'aide de l'agent.",
        question: "Qui a aidé Amine à arriver à temps ?",
        answerHint: {
          darija: "Agent dyal RER werrrah quai sahih.",
          english: "The RER agent showed him the right platform.",
          francais: "L'agent du RER lui a montré le bon quai."
        }
      }
    },
    {
      id: "etudiant-amis-soiree",
      seasonId: "saison-etudiant",
      n: 6,
      titleFr: "Amis et humour : la soirée",
      titleDarija: "Shab w dehk: soirée",
      titleEn: "Friends and humour: the evening",
      emoji: "😄",
      scene: {
        darija: "Soirée couscous m3a Khaoula w Yassine, histoire dyal simana b 4 temps.",
        english: "Couscous evening with Khaoula and Yassine, telling the week in 4 tenses.",
        francais: "Soirée couscous avec Khaoula et Yassine, raconter la semaine aux 4 temps."
      },
      paragraphs: [
        "Samedi soir, Amine invite Khaoula et Yassine dans son petit studio. Avant, il passait ses week-ends seul et il regardait des séries. Maintenant, il cuisine un grand couscous et il raconte sa semaine. Khaoula arrive avec un gâteau et une histoire incroyable de bus perdu.",
        "Pendant le repas, Amine a raconté sa semaine aux quatre temps, comme un jeu : « Je travaille, j'ai réparé un bug, demain je présenterai mon projet, et avant je stressais pour tout. » Khaoula a fait semblant de pleurer de fierté, et Yassine a ri très fort.",
        "Après le dessert, ils ont choisi un film drôle et ils ont bu du thé à la menthe. Khaoula a dit : « La semaine prochaine, on fera une soirée chez moi, et Amine racontera la suite. » Amine a souri. Paris, petit à petit, devenait sa maison, avec des amis et beaucoup de rires."
      ],
      dialogue: [
        {
          speaker: "Khaoula",
          formal: "Amine, raconte ta semaine, mais avec les quatre temps, s'il te plaît !",
          oral: "Amine, raconte ta semaine avec les quatre temps, stp !",
          darija: "Amine, 3awed simana dyalek b les quatre temps, 3afak !",
          english: "Amine, tell us your week, but with the four tenses, please!",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord : je travaille, j'ai corrigé un bug, et demain je présenterai mon projet.",
          oral: "D'accord : je travaille, j'ai corrigé un bug, et demain je présente mon projet.",
          darija: "D'accord: kankhdem, sallaht bug, w ghadda ghadi n9eddem projet dyali.",
          english: "OK: I work, I fixed a bug, and tomorrow I'll present my project.",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        },
        {
          speaker: "Yassine",
          formal: "Et avant, tu stressais pour chaque rendez-vous, non ?",
          oral: "Et avant, tu stressais pour chaque rendez-vous, hein ?",
          darija: "W 9bel, knti katstressi l kol rendez-vous, yak ?",
          english: "And before, you stressed about every appointment, right?",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, c'est vrai. La semaine prochaine, nous ferons une soirée chez Khaoula.",
          oral: "Ouais, c'est vrai. La semaine prochaine, on fera une soirée chez Khaoula.",
          darija: "Ah, s7i7. Simana jaya, ghadi ndirou soirée 3nd Khaoula.",
          english: "Yes, that's true. Next week, we'll have an evening at Khaoula's.",
          register: {
            darija: "M3a Khaoula w Yassine (shab): tu, chuis/t'as/y'a, fillers bhal ben/du coup.",
            english: "With Khaoula and Yassine (friends): tu, chuis/t'as/y'a, fillers like ben/du coup.",
            francais: "Avec Khaoula et Yassine (amis) : tu, chuis/t'as/y'a, et des mots comme ben, du coup."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Tu veux inviter tes amis chez toi. Tu dis quoi ?",
          prompt: {
            darija: "Bghit t3red shabek 3ndek. Chno tgoul ?",
            english: "You want to invite your friends over. What do you say?",
            francais: "Tu veux inviter tes amis chez toi. Tu dis quoi ?"
          },
          options: [
            {
              text: "« Samedi soir, je fais un couscous chez moi. Vous venez ? »",
              outcome: {
                darija: "Invitation wadha w zwina.",
                english: "A clear, nice invitation.",
                francais: "Une invitation claire et sympa."
              },
              good: true
            },
            {
              text: "« Venez chez moi, mais apportez tout, je ne cuisine pas. »",
              outcome: {
                darija: "Machi invitation zwina.",
                english: "Not a nice invitation.",
                francais: "Pas une invitation sympa."
              }
            },
            {
              text: "Tu attends qu'ils devinent tout seuls.",
              outcome: {
                darija: "Shabek ma ghadi y3erfouch.",
                english: "Your friends won't guess.",
                francais: "Tes amis ne devineront pas."
              }
            }
          ]
        },
        {
          promptFr: "Khaoula raconte une histoire drôle de bus perdu. Tu réagis comment ?",
          prompt: {
            darija: "Khaoula kat3awed histoire drôle dyal bus. Kifach tjaweb ?",
            english: "Khaoula tells a funny lost-bus story. How do you react?",
            francais: "Khaoula raconte une histoire drôle de bus perdu. Tu réagis comment ?"
          },
          options: [
            {
              text: "Je ris et je demande : « Et après, qu'est-ce qui s'est passé ? »",
              outcome: {
                darija: "Kaykhelli histoire tekemmel w dehk yb9a.",
                english: "Keeps the story and laughter going.",
                francais: "Ça fait continuer l'histoire et les rires."
              },
              good: true
            },
            {
              text: "Je regarde mon téléphone sans écouter.",
              outcome: {
                darija: "Machi zwin m3a sahbek.",
                english: "Not nice with your friend.",
                francais: "Pas sympa avec ton amie."
              }
            },
            {
              text: "Je dis : « Ton histoire n'est pas drôle. »",
              outcome: {
                darija: "Ghadi t9elle9 Khaoula.",
                english: "You'll upset Khaoula.",
                francais: "Tu vas vexer Khaoula."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Khaoula",
        npcLine: "Allez Amine, raconte ta semaine aux quatre temps !",
        prompt: {
          darija: "3awed simana dyalek l Khaoula b tu: présent (je travaille), passé composé (j'ai corrigé), futur (demain je présenterai), imparfait (avant je stressais).",
          english: "Tell Khaoula your week with tu: present, passé composé, future, imparfait.",
          francais: "Raconte ta semaine à Khaoula avec tu : présent, passé composé, futur, imparfait."
        },
        keywordGroups: [
          [
            "travaille",
            "etudie",
            "cuisine"
          ],
          [
            "ai corrige",
            "ai repare",
            "ai fini"
          ],
          [
            "demain",
            "presenterai",
            "ferai"
          ],
          [
            "avant",
            "stressais",
            "etais"
          ]
        ],
        tenseMarkers: [
          "je travaille",
          "ai corrige",
          "je presenterai",
          "je stressais"
        ],
        polite: "tu",
        modelFormal: "Je travaille à l'entrepôt et j'étudie. J'ai corrigé un bug cette semaine. Demain, je présenterai mon projet. Avant, je stressais pour tout, mais maintenant ça va mieux.",
        modelOral: "Je bosse et j'étudie. J'ai corrigé un bug cette semaine. Demain, je présente mon projet. Avant, je stressais pour tout, mais là, ça va mieux.",
        correction: {
          darija: "4 temps f histoire wa7da: présent daba, passé composé tsala, futur ghadda, imparfait 9bel.",
          english: "4 tenses in one story: present now, passé composé finished, future tomorrow, imparfait before.",
          francais: "4 temps dans une histoire : présent, passé composé, futur, imparfait."
        }
      },
      questions: [
        {
          q: "Qui Amine invite samedi soir ?",
          options: [
            "Sophie et le professeur",
            "Khaoula et Yassine",
            "Le propriétaire"
          ],
          answer: 1,
          whyDarija: "\"Amine invite Khaoula et Yassine\".",
          whyEn: "\"Amine invite Khaoula et Yassine\"."
        },
        {
          q: "Qu'est-ce qu'Amine cuisine ?",
          options: [
            "Des pâtes",
            "Un grand couscous",
            "Une pizza"
          ],
          answer: 1,
          whyDarija: "\"Il cuisine un grand couscous\".",
          whyEn: "\"Il cuisine un grand couscous\"."
        },
        {
          q: "Comment Amine raconte sa semaine ?",
          options: [
            "Aux quatre temps, comme un jeu",
            "En chantant",
            "En anglais seulement"
          ],
          answer: 0,
          whyDarija: "\"Il a raconté sa semaine aux quatre temps\".",
          whyEn: "\"Il a raconté sa semaine aux quatre temps\"."
        },
        {
          q: "Où sera la soirée la semaine prochaine ?",
          options: [
            "Chez Yassine",
            "Au restaurant",
            "Chez Khaoula"
          ],
          answer: 2,
          whyDarija: "\"On fera une soirée chez moi\" galet Khaoula.",
          whyEn: "\"On fera une soirée chez moi\" said Khaoula."
        }
      ],
      keyPhrases: [
        {
          fr: "Samedi soir, je fais un couscous chez moi. Vous venez ?",
          oral: "Samedi, couscous chez moi, vous venez ?",
          darija: "Sebt lila, ghadi ndir couscous 3ndi. Ghadi tjiw ?",
          english: "Saturday evening, I'm making couscous at mine. Are you coming?"
        },
        {
          fr: "Raconte ta semaine !",
          oral: "Allez, raconte ta semaine !",
          darija: "3awed simana dyalek !",
          english: "Tell us about your week!"
        },
        {
          fr: "Et après, qu'est-ce qui s'est passé ?",
          oral: "Et après, il s'est passé quoi ?",
          darija: "W men be3d, chno w9e3 ?",
          english: "And then, what happened?"
        },
        {
          fr: "Avant, je stressais pour tout.",
          oral: "Avant, je stressais pour tout, vraiment.",
          darija: "9bel, knt kanstressi l kolchi.",
          english: "Before, I stressed about everything."
        },
        {
          fr: "La semaine prochaine, on fera une soirée chez moi.",
          oral: "La semaine prochaine, soirée chez moi !",
          darija: "Simana jaya, soirée 3ndi !",
          english: "Next week, we'll have an evening at mine."
        },
        {
          fr: "Petit à petit, Paris devient ma maison.",
          oral: "Petit à petit, Paris, c'est ma maison.",
          darija: "Chwiya b chwiya, Paris wlat dari.",
          english: "Little by little, Paris is becoming my home."
        }
      ],
      vocab: [
        {
          fr: "une soirée",
          darija: "soirée / sahra",
          english: "an evening / party",
          defFr: "Un moment le soir avec des amis.",
          pos: "nom"
        },
        {
          fr: "un ami",
          darija: "sahbi / ami",
          english: "a friend",
          defFr: "Une personne qu'on aime et qui nous aide.",
          pos: "nom"
        },
        {
          fr: "un repas",
          darija: "repas / wajba",
          english: "a meal",
          defFr: "Le moment où on mange ensemble.",
          pos: "nom"
        },
        {
          fr: "un dessert",
          darija: "dessert / tahliya",
          english: "a dessert",
          defFr: "Le sucré après le repas : gâteau, fruits...",
          pos: "nom"
        },
        {
          fr: "un rire",
          darija: "dehk / rire",
          english: "laughter",
          defFr: "Le son quand quelque chose est drôle.",
          pos: "nom"
        },
        {
          fr: "inviter",
          darija: "y3red / yinviti",
          english: "to invite",
          defFr: "Dire : viens chez moi samedi !",
          pos: "verbe"
        },
        {
          fr: "cuisiner",
          darija: "ytayyeb",
          english: "to cook",
          defFr: "Préparer à manger.",
          pos: "verbe"
        },
        {
          fr: "raconter",
          darija: "y3awed histoire",
          english: "to tell (a story)",
          defFr: "Dire une histoire à des amis.",
          pos: "verbe"
        },
        {
          fr: "incroyable",
          darija: "incroyable / ma kaytsedde9ch",
          english: "incredible",
          defFr: "Très surprenant, presque impossible.",
          pos: "adjectif"
        },
        {
          fr: "perdu",
          darija: "tayeh / perdu",
          english: "lost",
          defFr: "On ne sait pas où on est.",
          pos: "adjectif"
        },
        {
          fr: "seul",
          darija: "bo7do",
          english: "alone",
          defFr: "Sans amis, sans famille.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Raconter aux 4 temps : présent, passé composé, futur, imparfait",
        note: {
          darija: "Présent = daba, passé composé = tsala, futur = ghadda, imparfait = 9bel/habitude. 3awed simana dyalek hakda.",
          english: "Present = now, passé composé = finished, future = tomorrow, imparfait = before/habit.",
          francais: "Présent maintenant, passé composé fini, futur demain, imparfait avant."
        },
        linkView: "verbs"
      },
      tenses: [
        {
          form: "invite",
          tense: "present",
          infinitive: "inviter",
          person: "il"
        },
        {
          form: "cuisine",
          tense: "present",
          infinitive: "cuisiner",
          person: "il"
        },
        {
          form: "raconte",
          tense: "present",
          infinitive: "raconter",
          person: "il"
        },
        {
          form: "je travaille",
          tense: "present",
          infinitive: "travailler",
          person: "je"
        },
        {
          form: "passait",
          tense: "imparfait",
          infinitive: "passer",
          person: "il"
        },
        {
          form: "regardait",
          tense: "imparfait",
          infinitive: "regarder",
          person: "il"
        },
        {
          form: "je stressais",
          tense: "imparfait",
          infinitive: "stresser",
          person: "je"
        },
        {
          form: "devenait",
          tense: "imparfait",
          infinitive: "devenir",
          person: "elle"
        },
        {
          form: "a raconté",
          tense: "passeCompose",
          infinitive: "raconter",
          person: "il"
        },
        {
          form: "j'ai réparé",
          tense: "passeCompose",
          infinitive: "réparer",
          person: "je"
        },
        {
          form: "ont choisi",
          tense: "passeCompose",
          infinitive: "choisir",
          person: "ils"
        },
        {
          form: "ont bu",
          tense: "passeCompose",
          infinitive: "boire",
          person: "ils"
        },
        {
          form: "je présenterai",
          tense: "futurSimple",
          infinitive: "présenter",
          person: "je"
        },
        {
          form: "on fera",
          tense: "futurSimple",
          infinitive: "faire",
          person: "on"
        },
        {
          form: "racontera",
          tense: "futurSimple",
          infinitive: "raconter",
          person: "il"
        },
        {
          form: "ferons",
          tense: "futurSimple",
          infinitive: "faire",
          person: "nous"
        }
      ],
      expressions: [
        {
          text: "petit à petit",
          darija: "chwiya b chwiya",
          english: "little by little",
          defFr: "Lentement, avec le temps."
        },
        {
          text: "fait semblant",
          darija: "dar rasso / fait semblant",
          english: "pretended",
          defFr: "Faire comme si, mais ce n'est pas vrai."
        },
        {
          text: "thé à la menthe",
          darija: "atay b na3na3",
          english: "mint tea",
          defFr: "Le thé vert avec des feuilles de menthe."
        }
      ],
      extension: {
        line: "Entouré de ses amis, Amine réalisait à quel point sa vie parisienne avait changé en quelques mois.",
        question: "Qu'est-ce qu'Amine réalise pendant la soirée ?",
        answerHint: {
          darija: "Belli hyato f Paris tbdelat bezzaf.",
          english: "That his Paris life has changed a lot.",
          francais: "Que sa vie à Paris a beaucoup changé."
        }
      }
    }
  ]
};

export const seasonsC: Season[] = [logistiqueSeason, etudiantSeason];
