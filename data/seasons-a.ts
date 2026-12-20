/* Story seasons A: emploi (job search) + restaurant (kitchen work).
   Real-life A1-A2 French for Amine in Paris: narration + formal/oral dialogue,
   Darija (Arabizi) help, français facile. */
import type { Season } from "./seasons-types";

const emploiSeason: Season = {
  id: "saison-emploi",
  path: "emploi",
  titleFr: "Trouver un travail",
  titleDarija: "Nl9a khedma",
  titleEn: "Finding a job",
  emoji: "🔍",
  color: "#2563eb",
  characters: [
    "Amine",
    "Khaoula",
    "Nadia (recruteuse)",
    "Karim (chef)",
    "Yassine (collègue)"
  ],
  chapters: [
    {
      id: "emploi-cv-envoi",
      seasonId: "saison-emploi",
      n: 1,
      titleFr: "Envoyer son CV",
      titleDarija: "Nsifet CV dyali",
      titleEn: "Sending my CV",
      emoji: "📄",
      scene: {
        darija: "Amine f bit sghir f Paris m3a Khaoula, kayssayeb CV w kayssifto l restaurants w agences.",
        english: "Amine in his small Paris room with Khaoula, fixing his CV and sending it to restaurants and agencies.",
        francais: "Amine est dans sa petite chambre à Paris avec Khaoula. Il prépare son CV."
      },
      paragraphs: [
        "Lundi matin, Amine était assis dans sa petite chambre à Paris. Avant, au Maroc, il travaillait dans un café et il servait les clients avec le sourire. Maintenant, il cherche un travail en France et il regarde les annonces tous les jours.",
        "Khaoula est venue avec deux cafés et un ordinateur. Elle a lu son CV lentement. « Tes qualités sont bonnes, mais il faut écrire des phrases courtes », elle a dit. Amine a corrigé le CV : sérieux, ponctuel, motivé et disponible le week-end.",
        "Ensuite, il a envoyé son CV à huit restaurants et à deux agences d'intérim. Soudain, l'ordinateur a fait un bruit bizarre et l'écran est devenu noir. Amine a paniqué, mais Khaoula a ri : c'était juste la batterie vide !",
        "Le soir, Amine était fatigué mais fier. Demain, il imprimera son CV et il ira dans les agences. Il se dit : « Je ne parle pas parfaitement, mais je vais apprendre et je vais trouver ma chance. »"
      ],
      dialogue: [
        {
          speaker: "Khaoula",
          formal: "Tu dois montrer tes qualités et ton expérience dans ton CV.",
          oral: "Faut montrer tes qualités w ton expérience dans ton CV, tu vois ?",
          darija: "Khass tbeyen les qualités w l expérience dyalek f CV.",
          english: "You must show your qualities and experience in your CV.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "Je suis sérieux et ponctuel, mais je suis un peu stressé.",
          oral: "Chuis sérieux, chuis ponctuel, mais bon, chuis un peu stressé quoi.",
          darija: "Ana sérieux w kanji f lwa9t, walakin stressé chwiya.",
          english: "I am serious and punctual, but a bit stressed.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Khaoula",
          formal: "Tu vas envoyer ton CV aujourd'hui, sans attendre demain.",
          oral: "Tu vas l'envoyer aujourd'hui hein, pas demain, faut pas attendre.",
          darija: "Ghadi tsifet CV lyom, bla ma tsennna ghadda.",
          english: "You will send your CV today, without waiting for tomorrow.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, je vais aussi préparer une phrase pour me présenter.",
          oral: "Ok, je vais aussi préparer une petite phrase pour me présenter, tu vois.",
          darija: "Safi, ghadi nwejed hta phrase bach n9eddem rassi.",
          english: "OK, I'll also prepare a sentence to introduce myself.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "L'ordinateur s'éteint. Que fait Amine ?",
          prompt: {
            darija: "L ordinateur tfa. Ach ghadi ydir Amine ?",
            english: "The computer turns off. What does Amine do?",
            francais: "L'ordinateur ne marche plus. Que fait Amine ?"
          },
          options: [
            {
              text: "Il panique et il arrête tout.",
              outcome: {
                darija: "Ghadi ykhaf w yhebess kolchi, w ghadi ykhsser lwa9t.",
                english: "He panics and stops everything, losing time.",
                francais: "Il a peur et il arrête. Ce n'est pas bien."
              }
            },
            {
              text: "Il vérifie la batterie et il branche l'ordinateur.",
              outcome: {
                darija: "Ahsan : ychouf batterie w ybranchi l ordinateur w ykemmel.",
                english: "Best: check the battery, plug it in and continue.",
                francais: "Il vérifie et il continue. C'est bien."
              },
              good: true
            },
            {
              text: "Il envoie son CV sans le relire.",
              outcome: {
                darija: "CV bla relecture y9der ykoun fih aghlat.",
                english: "A CV without proofreading can have mistakes.",
                francais: "Il ne relit pas. Il y a des fautes."
              }
            }
          ]
        },
        {
          promptFr: "Comment écrire ses qualités dans le CV ?",
          prompt: {
            darija: "Kifach ykteb les qualités f CV ?",
            english: "How should he write his qualities in the CV?",
            francais: "Comment écrire ses qualités ?"
          },
          options: [
            {
              text: "Des phrases courtes : sérieux, ponctuel, motivé.",
              outcome: {
                darija: "Phrases 9sar w wadhin, recruteur kayfhem b zerba.",
                english: "Short clear phrases: the recruiter understands fast.",
                francais: "Des mots courts et clairs, c'est parfait."
              },
              good: true
            },
            {
              text: "Une très longue histoire de sa vie.",
              outcome: {
                darija: "Histoire twila bezzaf, recruteur ma 3ndo wa9t.",
                english: "A very long life story: recruiters have no time.",
                francais: "C'est trop long, le recruteur ne lit pas."
              }
            },
            {
              text: "Rien, le CV est vide.",
              outcome: {
                darija: "CV khawi ma kay3awen b walo.",
                english: "An empty CV helps nobody.",
                francais: "Un CV vide n'aide pas."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Khaoula",
        npcLine: "Alors Amine, présente-toi en une phrase, comme à un recruteur !",
        prompt: {
          darija: "9eddem rassek f phrase wa7da : smiya, expérience, qualités, disponibilité.",
          english: "Introduce yourself in one sentence: name, experience, qualities, availability.",
          francais: "Présente-toi : ton nom, ton expérience, tes qualités."
        },
        keywordGroups: [
          [
            "je m'appelle",
            "je suis amine"
          ],
          [
            "experience",
            "travaill"
          ],
          [
            "serieux",
            "ponctuel",
            "motive"
          ],
          [
            "disponible",
            "week-end",
            "weekend"
          ]
        ],
        tenseMarkers: [
          "je m'appelle",
          "j'ai",
          "je suis"
        ],
        polite: "either",
        modelFormal: "Bonjour, je m'appelle Amine. J'ai de l'expérience au Maroc, je suis sérieux et ponctuel, et je suis disponible le week-end.",
        modelOral: "Salut, moi c'est Amine, j'ai déjà travaillé au Maroc, chuis sérieux, ponctuel, et dispo le week-end.",
        correction: {
          darija: "Goul smiytek, expérience, jouj qualités w disponibilité. Phrase 9sira w wadha.",
          english: "Say your name, experience, two qualities and availability. Short and clear.",
          francais: "Dis ton nom, ton expérience, deux qualités et ta disponibilité."
        }
      },
      questions: [
        {
          q: "Où travaillait Amine avant, au Maroc ?",
          options: [
            "Dans un café",
            "Dans une banque",
            "Dans une école"
          ],
          answer: 0,
          whyDarija: "Kan kaykhdem f café w kayservi les clients.",
          whyEn: "He worked in a café serving customers."
        },
        {
          q: "À qui Amine a envoyé son CV ?",
          options: [
            "À sa famille",
            "À huit restaurants et deux agences",
            "À personne"
          ],
          answer: 1,
          whyDarija: "Sifto l tmanya restaurants w jouj agences intérim.",
          whyEn: "He sent it to eight restaurants and two agencies."
        },
        {
          q: "Pourquoi l'écran est devenu noir ?",
          options: [
            "L'ordinateur est cassé",
            "La batterie était vide",
            "Khaoula a éteint la lumière"
          ],
          answer: 1,
          whyDarija: "Ghir batterie khawya, machi ordinateur mkhesser.",
          whyEn: "Just an empty battery, not a broken computer."
        },
        {
          q: "Qu'est-ce qu'Amine fera demain ?",
          options: [
            "Il dormira toute la journée",
            "Il imprimera son CV et ira dans les agences",
            "Il partira au Maroc"
          ],
          answer: 1,
          whyDarija: "Ghadda ghadi ytbe3 CV w ymchi l agences.",
          whyEn: "Tomorrow he'll print his CV and go to agencies."
        }
      ],
      keyPhrases: [
        {
          fr: "Je cherche du travail.",
          oral: "Chuis en train de chercher du taf.",
          darija: "Kan9elleb 3la khedma.",
          english: "I'm looking for work."
        },
        {
          fr: "Voici mon CV.",
          oral: "Tiens, voilà mon CV.",
          darija: "Ha CV dyali.",
          english: "Here is my CV."
        },
        {
          fr: "Je suis sérieux, ponctuel et motivé.",
          oral: "Chuis sérieux, ponctuel, motivé, tout ça.",
          darija: "Ana sérieux, kanji f lwa9t w motivé.",
          english: "I'm serious, punctual and motivated."
        },
        {
          fr: "J'ai de l'expérience au Maroc.",
          oral: "J'ai déjà bossé au Maroc, ouais.",
          darija: "3ndi expérience f lMaghrib.",
          english: "I have experience in Morocco."
        },
        {
          fr: "Je suis disponible le week-end.",
          oral: "Chuis dispo le week-end.",
          darija: "Ana disponible f week-end.",
          english: "I'm available on weekends."
        },
        {
          fr: "Je vais apprendre vite.",
          oral: "Je vais apprendre vite, t'inquiète.",
          darija: "Ghadi net3ellem b zerba.",
          english: "I'll learn quickly."
        }
      ],
      vocab: [
        {
          fr: "le CV",
          darija: "CV / sira datiya",
          english: "CV / résumé",
          defFr: "Un papier avec ton nom, ton expérience et tes qualités.",
          pos: "nom"
        },
        {
          fr: "une annonce",
          darija: "i3lan dyal khedma",
          english: "a job advert",
          defFr: "Un texte qui dit : on cherche un travailleur.",
          pos: "nom"
        },
        {
          fr: "une qualité",
          darija: "sifa zwina f bnadem",
          english: "a quality",
          defFr: "Une bonne chose chez toi : sérieux, ponctuel.",
          pos: "nom"
        },
        {
          fr: "ponctuel",
          darija: "kayji f lwa9t",
          english: "punctual",
          defFr: "Il arrive toujours à l'heure.",
          pos: "adjectif"
        },
        {
          fr: "motivé",
          darija: "motivé / 3ndo raghba ykhdem",
          english: "motivated",
          defFr: "Il veut vraiment travailler.",
          pos: "adjectif"
        },
        {
          fr: "envoyer",
          darija: "ysifet",
          english: "to send",
          defFr: "Donner une lettre ou un CV à quelqu'un, par internet ou par la poste.",
          pos: "verbe"
        },
        {
          fr: "une agence d'intérim",
          darija: "agence dyal khedma mo2a9ata",
          english: "a temp agency",
          defFr: "Une entreprise qui trouve des missions de travail courtes.",
          pos: "nom"
        },
        {
          fr: "imprimer",
          darija: "ytbe3",
          english: "to print",
          defFr: "Faire un papier avec l'ordinateur.",
          pos: "verbe"
        },
        {
          fr: "disponible",
          darija: "disponible / khawi lwa9t",
          english: "available",
          defFr: "Tu peux travailler ce jour-là.",
          pos: "adjectif"
        },
        {
          fr: "une batterie",
          darija: "batterie",
          english: "a battery",
          defFr: "Elle donne l'énergie au téléphone ou à l'ordinateur.",
          pos: "nom"
        }
      ],
      grammar: {
        title: "Présent + imparfait : maintenant / avant",
        note: {
          darija: "Présent = daba (je cherche). Imparfait = 9bel, habitude (je travaillais).",
          english: "Present = now (je cherche). Imparfait = before, habits (je travaillais).",
          francais: "Maintenant je cherche. Avant, je travaillais."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "était",
          tense: "imparfait",
          infinitive: "être",
          person: "il"
        },
        {
          form: "travaillait",
          tense: "imparfait",
          infinitive: "travailler",
          person: "il"
        },
        {
          form: "cherche",
          tense: "present",
          infinitive: "chercher",
          person: "il"
        },
        {
          form: "a lu",
          tense: "passeCompose",
          infinitive: "lire",
          person: "elle"
        },
        {
          form: "a envoyé",
          tense: "passeCompose",
          infinitive: "envoyer",
          person: "il"
        },
        {
          form: "imprimera",
          tense: "futurSimple",
          infinitive: "imprimer",
          person: "il"
        },
        {
          form: "ira",
          tense: "futurSimple",
          infinitive: "aller",
          person: "il"
        },
        {
          form: "je suis",
          tense: "present",
          infinitive: "être",
          person: "je"
        },
        {
          form: "tu dois",
          tense: "present",
          infinitive: "devoir",
          person: "tu"
        }
      ],
      expressions: [
        {
          text: "avec le sourire",
          darija: "b ibtissama",
          english: "with a smile",
          defFr: "Content et gentil avec les gens."
        },
        {
          text: "batterie vide",
          darija: "batterie khawya",
          english: "empty battery",
          defFr: "Il n'y a plus d'énergie."
        },
        {
          text: "trouver ma chance",
          darija: "nl9a lforsa dyali",
          english: "find my chance",
          defFr: "Trouver une bonne occasion."
        }
      ],
      extension: {
        line: "Bien que son français soit encore fragile, Amine refuse de baisser les bras.",
        question: "Pourquoi Amine ne baisse pas les bras ?",
        answerHint: {
          darija: "Hit bgha yel9a khedma w yet3ellem, w ma kaystesslemch.",
          english: "Because he wants a job and to learn; he doesn't give up.",
          francais: "Il veut travailler et apprendre, il continue."
        }
      }
    },
    {
      id: "emploi-appel-recruteur",
      seasonId: "saison-emploi",
      n: 2,
      titleFr: "L'appel de la recruteuse",
      titleDarija: "Appel dyal recruteuse Nadia",
      titleEn: "The recruiter's call",
      emoji: "📞",
      scene: {
        darija: "Mardi sbah, téléphone dyal Amine kayrinn. Nadia mn agence intérim kat3eyyet lih.",
        english: "Tuesday morning, Amine's phone rings. Nadia from the temp agency calls him.",
        francais: "Mardi matin, le téléphone d'Amine sonne. C'est Nadia, de l'agence."
      },
      paragraphs: [
        "Mardi matin, Amine prenait son petit déjeuner quand son téléphone a sonné. C'était un numéro inconnu. Son cœur battait vite, mais il a répondu calmement : « Allô, bonjour, c'est Amine. » Une voix gentille a dit : « Bonjour, c'est Nadia, de l'agence Horizon Travail. »",
        "Nadia parlait vite et Amine ne comprenait pas tout. Avant, il raccrochait quand il avait peur. Aujourd'hui, il respire et il demande poliment de répéter plus lentement. Nadia répète avec le sourire dans la voix, sans se fâcher.",
        "« Nous avons reçu votre CV, dit Nadia. Vous pouvez venir jeudi à dix heures pour un entretien ? Apportez votre pièce d'identité. » Amine regarde son agenda et il note la date en grosses lettres sur le frigo, pour ne pas oublier.",
        "Après l'appel, Amine saute de joie dans sa chambre. Il envoie un message à Khaoula : « L'agence m'a appelé ! » Demain, il préparera ses phrases et jeudi, il arrivera en avance. Son aventure commence vraiment."
      ],
      dialogue: [
        {
          speaker: "Nadia",
          formal: "Bonjour Amine, nous avons reçu votre CV ce matin.",
          oral: "Bonjour Amine, on a reçu votre CV ce matin, c'est bon.",
          darija: "Salam Amine, wselna CV dyalek had sbah.",
          english: "Hello Amine, we received your CV this morning.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Excusez-moi, vous pouvez répéter plus lentement, s'il vous plaît ?",
          oral: "Pardon, vous pouvez répéter plus lentement s'il vous plaît ? Chuis un peu perdu là.",
          darija: "Smeh liya, t9der t3awed b chwiya 3afak ?",
          english: "Sorry, can you repeat more slowly, please?",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Nadia",
          formal: "Vous pouvez venir jeudi à dix heures pour un entretien ?",
          oral: "Vous pouvez passer jeudi à dix heures pour l'entretien, ça vous va ?",
          darija: "T9der tji nhar lkhamis f l3echra l entretien ?",
          english: "Can you come Thursday at ten for an interview?",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, jeudi à dix heures, c'est parfait pour moi, merci beaucoup.",
          oral: "Oui oui, jeudi dix heures, parfait pour moi, merci beaucoup hein.",
          darija: "Ah, lkhamis f l3echra parfait liya, choukran bezzaf.",
          english: "Yes, Thursday at ten is perfect for me, thank you very much.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Nadia parle trop vite. Que dit Amine ?",
          prompt: {
            darija: "Nadia katheder b zerba. Ach ygoul Amine ?",
            english: "Nadia speaks too fast. What does Amine say?",
            francais: "Nadia parle vite. Que dit Amine ?"
          },
          options: [
            {
              text: "« Excusez-moi, vous pouvez répéter plus lentement, s'il vous plaît ? »",
              outcome: {
                darija: "Phrase polie w wadha, recruteuse ghadi tfhem w t3awed.",
                english: "Polite and clear: she will understand and repeat.",
                francais: "C'est poli et clair. Très bien."
              },
              good: true
            },
            {
              text: "« Parlez moins vite ! »",
              outcome: {
                darija: "Amr bla adab, y9der y9elle9 recruteuse.",
                english: "An order without politeness can annoy the recruiter.",
                francais: "C'est un ordre, ce n'est pas poli."
              }
            },
            {
              text: "Il ne dit rien et il raccroche.",
              outcome: {
                darija: "Ila skhet w 9te3, ghadi ykhsser lforsa.",
                english: "Hanging up loses the opportunity.",
                francais: "Il perd sa chance."
              }
            }
          ]
        },
        {
          promptFr: "Comment ne pas oublier le rendez-vous ?",
          prompt: {
            darija: "Kifach ma ynsach rendez-vous ?",
            english: "How can he not forget the appointment?",
            francais: "Comment ne pas oublier le rendez-vous ?"
          },
          options: [
            {
              text: "Il note la date sur le frigo et dans son téléphone.",
              outcome: {
                darija: "Ykteb date f jouj blays, ma ghadi ynsa.",
                english: "Writing it in two places means he won't forget.",
                francais: "Il écrit la date. C'est bien."
              },
              good: true
            },
            {
              text: "Il fait confiance à sa mémoire, sans noter.",
              outcome: {
                darija: "Bla note, y9der ynsa lwa9t w nhar.",
                english: "Without a note, he may forget the day and time.",
                francais: "Sans note, il peut oublier."
              }
            },
            {
              text: "Il demande à Khaoula de venir à sa place.",
              outcome: {
                darija: "Entretien dyalo howa, khasso ymchi b rasso.",
                english: "It's his interview; he must go himself.",
                francais: "C'est son entretien, il doit y aller."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Nadia",
        npcLine: "Bonjour, c'est Nadia de l'agence. Vous pouvez venir jeudi à dix heures ?",
        prompt: {
          darija: "Jawb Nadia b adab : ah, nhar w lwa9t, w choukran. Sta3mel vous.",
          english: "Answer Nadia politely: yes, the day and time, and thank you. Use vous.",
          francais: "Réponds poliment avec vous : oui, jeudi à dix heures, merci."
        },
        keywordGroups: [
          [
            "oui",
            "bien sur",
            "d'accord"
          ],
          [
            "jeudi"
          ],
          [
            "dix heures",
            "10 heures",
            "10h"
          ],
          [
            "merci"
          ]
        ],
        tenseMarkers: [
          "jeudi",
          "merci"
        ],
        polite: "vous",
        modelFormal: "Oui, bien sûr. Jeudi à dix heures, c'est parfait pour moi. Merci beaucoup, madame.",
        modelOral: "Oui oui, jeudi dix heures ça me va, merci beaucoup hein.",
        correction: {
          darija: "3awed nhar w lwa9t bach tbeyen belli fhemti, w goul merci b vous.",
          english: "Repeat the day and time to show you understood, and say merci with vous.",
          francais: "Répète le jour et l'heure, et dis merci avec vous."
        }
      },
      questions: [
        {
          q: "Qui appelle Amine mardi matin ?",
          options: [
            "Khaoula",
            "Nadia, de l'agence Horizon Travail",
            "Le chef Karim"
          ],
          answer: 1,
          whyDarija: "Nadia mn agence Horizon Travail 3eytet lih.",
          whyEn: "Nadia from the Horizon Travail agency called him."
        },
        {
          q: "Pourquoi Amine demande de répéter ?",
          options: [
            "Nadia parle vite",
            "Il dort encore",
            "Le téléphone est cassé"
          ],
          answer: 0,
          whyDarija: "Nadia katheder b zerba w howa ma fhemch kolchi.",
          whyEn: "Nadia speaks fast and he didn't understand everything."
        },
        {
          q: "Quand est l'entretien ?",
          options: [
            "Mardi à dix heures",
            "Jeudi à dix heures",
            "Vendredi soir"
          ],
          answer: 1,
          whyDarija: "L entretien nhar lkhamis f l3echra.",
          whyEn: "The interview is Thursday at ten."
        },
        {
          q: "Où Amine note la date ?",
          options: [
            "Sur le frigo",
            "Sur la porte du voisin",
            "Il ne note rien"
          ],
          answer: 0,
          whyDarija: "Kteb date b hrouf kbar 3la frigo.",
          whyEn: "He wrote the date in big letters on the fridge."
        }
      ],
      keyPhrases: [
        {
          fr: "Allô, bonjour, c'est Amine.",
          oral: "Allô, ouais c'est Amine.",
          darija: "Allô, salam, ana Amine.",
          english: "Hello, this is Amine."
        },
        {
          fr: "Vous pouvez répéter plus lentement, s'il vous plaît ?",
          oral: "Pardon, vous pouvez répéter plus lentement, s'il vous plaît ? Chuis un peu perdu là.",
          darija: "T9der t3awed b chwiya 3afak ?",
          english: "Can you repeat more slowly, please?"
        },
        {
          fr: "Je n'ai pas bien compris.",
          oral: "J'ai pas bien compris, désolé.",
          darija: "Ma fhemtch mzyan.",
          english: "I didn't understand well."
        },
        {
          fr: "Jeudi à dix heures, c'est parfait pour moi.",
          oral: "Jeudi dix heures, parfait pour moi.",
          darija: "Lkhamis f l3echra parfait liya.",
          english: "Thursday at ten is perfect for me."
        },
        {
          fr: "Je note la date.",
          oral: "Je note ça tout de suite.",
          darija: "Ghadi nkteb date daba.",
          english: "I'll note the date."
        },
        {
          fr: "Merci beaucoup pour votre appel.",
          oral: "Merci beaucoup pour l'appel hein.",
          darija: "Choukran bezzaf 3la l appel.",
          english: "Thank you very much for your call."
        }
      ],
      vocab: [
        {
          fr: "un numéro inconnu",
          darija: "numéro ma ma3roufch",
          english: "an unknown number",
          defFr: "Un numéro que tu ne connais pas.",
          pos: "nom"
        },
        {
          fr: "raccrocher",
          darija: "y9te3 téléphone",
          english: "to hang up",
          defFr: "Arrêter l'appel au téléphone.",
          pos: "verbe"
        },
        {
          fr: "lentement",
          darija: "b chwiya b chwiya",
          english: "slowly",
          defFr: "Pas vite, doucement.",
          pos: "adverbe"
        },
        {
          fr: "un entretien",
          darija: "entretien / mo9abala",
          english: "an interview",
          defFr: "Une réunion pour un travail, avec des questions.",
          pos: "nom"
        },
        {
          fr: "un rendez-vous",
          darija: "rendez-vous / maw3id",
          english: "an appointment",
          defFr: "Un jour et une heure pour voir quelqu'un.",
          pos: "nom"
        },
        {
          fr: "un agenda",
          darija: "agenda",
          english: "a diary / planner",
          defFr: "Un petit livre ou une application pour les rendez-vous.",
          pos: "nom"
        },
        {
          fr: "noter",
          darija: "ykteb note",
          english: "to note down",
          defFr: "Écrire pour ne pas oublier.",
          pos: "verbe"
        },
        {
          fr: "une pièce d'identité",
          darija: "wathi9a dyal huwiya",
          english: "an ID document",
          defFr: "Passeport ou carte pour dire qui tu es.",
          pos: "nom"
        },
        {
          fr: "en avance",
          darija: "9bel lwa9t",
          english: "early",
          defFr: "Avant l'heure, pas en retard.",
          pos: "expression"
        },
        {
          fr: "sauter de joie",
          darija: "yne99ez b lfarha",
          english: "to jump with joy",
          defFr: "Être très content et sauter.",
          pos: "expression"
        }
      ],
      grammar: {
        title: "Vous + s'il vous plaît : la politesse au téléphone",
        note: {
          darija: "M3a recruteuse : vous, excusez-moi, s'il vous plaît. Hadi hiya l adab.",
          english: "With a recruiter: vous, excusez-moi, s'il vous plaît. That's politeness.",
          francais: "Avec une recruteuse, on dit vous et s'il vous plaît."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "prenait",
          tense: "imparfait",
          infinitive: "prendre",
          person: "il"
        },
        {
          form: "a sonné",
          tense: "passeCompose",
          infinitive: "sonner",
          person: "il"
        },
        {
          form: "battait",
          tense: "imparfait",
          infinitive: "battre",
          person: "il"
        },
        {
          form: "raccrochait",
          tense: "imparfait",
          infinitive: "raccrocher",
          person: "il"
        },
        {
          form: "respire",
          tense: "present",
          infinitive: "respirer",
          person: "il"
        },
        {
          form: "avons reçu",
          tense: "passeCompose",
          infinitive: "recevoir",
          person: "nous"
        },
        {
          form: "préparera",
          tense: "futurSimple",
          infinitive: "préparer",
          person: "il"
        },
        {
          form: "arrivera",
          tense: "futurSimple",
          infinitive: "arriver",
          person: "il"
        },
        {
          form: "vous pouvez",
          tense: "present",
          infinitive: "pouvoir",
          person: "vous"
        }
      ],
      expressions: [
        {
          text: "avec le sourire dans la voix",
          darija: "sout fiha ibtissama",
          english: "with a smile in her voice",
          defFr: "On entend qu'elle est gentille."
        },
        {
          text: "en grosses lettres",
          darija: "b hrouf kbar",
          english: "in big letters",
          defFr: "Écrit grand, facile à voir."
        },
        {
          text: "en avance",
          darija: "9bel lwa9t",
          english: "early",
          defFr: "Avant l'heure."
        }
      ],
      extension: {
        line: "Malgré son stress, Amine a su demander à son interlocutrice de ralentir le débit.",
        question: "Qu'est-ce qu'Amine a su faire malgré son stress ?",
        answerHint: {
          darija: "9der ygoul l Nadia t3awed b chwiya, b adab.",
          english: "He managed to politely ask Nadia to repeat slowly.",
          francais: "Il a demandé poliment de répéter lentement."
        }
      }
    },
    {
      id: "emploi-entretien-experience",
      seasonId: "saison-emploi",
      n: 3,
      titleFr: "L'entretien : mon expérience",
      titleDarija: "L entretien : l expérience dyali",
      titleEn: "The interview: my experience",
      emoji: "💼",
      scene: {
        darija: "Jeudi, Amine f l agence m3a Nadia. Kayheder 3la l expérience dyalo f lMaghrib.",
        english: "Thursday, Amine at the agency with Nadia. He talks about his experience in Morocco.",
        francais: "Jeudi, Amine est à l'agence avec Nadia. Il parle de son expérience."
      },
      paragraphs: [
        "Jeudi matin, Amine s'est levé tôt et il a mis une chemise propre. Avant, au Maroc, il travaillait dans un petit café près de la mer. Il servait les clients, il préparait les jus et il nettoyait les tables tous les soirs.",
        "À l'agence, Nadia l'attendait avec un sourire. « Bonjour Amine, asseyez-vous. Parlez-moi de votre expérience. » Amine a respiré et il a parlé lentement. Il a expliqué son travail et il a dit qu'il aimait travailler en équipe.",
        "« Et en France, qu'est-ce que vous cherchez ? » demande Nadia. Amine répond qu'il cherche un poste en restaurant ou en nettoyage. Il est disponible du lundi au samedi, même tôt le matin, et il apprend le français tous les jours.",
        "À la fin, Nadia sourit : « Votre profil est intéressant. Je vous appellerai demain avec une proposition. » Amine sort de l'agence fier de lui. Il n'a pas tout compris, mais il a parlé, et c'est déjà une victoire."
      ],
      dialogue: [
        {
          speaker: "Nadia",
          formal: "Parlez-moi de votre expérience au Maroc, s'il vous plaît.",
          oral: "Alors, parlez-moi un peu de votre expérience au Maroc ?",
          darija: "Hder liya 3la l expérience dyalek f lMaghrib 3afak.",
          english: "Tell me about your experience in Morocco, please.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Je travaillais dans un café et je servais les clients tous les jours.",
          oral: "Avant, je bossais dans un café, je servais les clients tous les jours quoi.",
          darija: "9bel kent kankhdem f café w kansevi les clients kol nhar.",
          english: "I worked in a café and served customers every day.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Nadia",
          formal: "Vous êtes disponible quels jours de la semaine ?",
          oral: "Vous êtes dispo quels jours, dans la semaine ?",
          darija: "Achmen ayam nta disponible f semaine ?",
          english: "Which days of the week are you available?",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Je suis disponible du lundi au samedi, même tôt le matin.",
          oral: "Chuis dispo du lundi au samedi, même tôt le matin, y'a pas de souci.",
          darija: "Ana disponible mn tnin l sebt, hata sbah bekri.",
          english: "I'm available Monday to Saturday, even early in the morning.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Nadia demande : « Parlez-moi de vous. » Que répond Amine ?",
          prompt: {
            darija: "Nadia katgoul hder 3la rassek. Ach yjawb ?",
            english: "Nadia says: tell me about yourself. What does he answer?",
            francais: "Nadia demande de parler de lui. Que répond Amine ?"
          },
          options: [
            {
              text: "Son expérience au Maroc, ses qualités, sa disponibilité.",
              outcome: {
                darija: "Expérience + qualités + disponibilité : jawab kamel w mofid.",
                english: "Experience + qualities + availability: complete and useful.",
                francais: "L'expérience, les qualités, la disponibilité : c'est complet."
              },
              good: true
            },
            {
              text: "Il parle seulement de sa famille pendant dix minutes.",
              outcome: {
                darija: "Familia mohima walakin recruteuse bghat lkhedma.",
                english: "Family matters, but the recruiter wants work info.",
                francais: "La recruteuse veut parler du travail."
              }
            },
            {
              text: "Il dit : « Je ne sais pas » et il regarde le sol.",
              outcome: {
                darija: "Jawab khawi kaykhelle3 recruteuse.",
                english: "An empty answer worries the recruiter.",
                francais: "Cette réponse n'aide pas."
              }
            }
          ]
        },
        {
          promptFr: "Amine ne comprend pas une question. Que fait-il ?",
          prompt: {
            darija: "Amine ma fhemch question. Ach ydir ?",
            english: "Amine doesn't understand a question. What does he do?",
            francais: "Il ne comprend pas une question. Que fait-il ?"
          },
          options: [
            {
              text: "Il dit poliment : « Pardon, vous pouvez répéter ? »",
              outcome: {
                darija: "Ygoul b adab 3awed 3afak, ahsan mn yskhet.",
                english: "Politely asking to repeat beats staying silent.",
                francais: "Demander poliment, c'est bien."
              },
              good: true
            },
            {
              text: "Il répond « oui » à tout, sans comprendre.",
              outcome: {
                darija: "Ygoul ah l kolchi bla ma yfhem y9der ydir machakil.",
                english: "Saying yes to everything can create problems.",
                francais: "Dire oui sans comprendre est dangereux."
              }
            },
            {
              text: "Il sort de la pièce sans rien dire.",
              outcome: {
                darija: "Ykhrej bla ma ygoul walo, ghadi ykhsser lforsa.",
                english: "Leaving silently loses the chance.",
                francais: "Il perd sa chance."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Nadia",
        npcLine: "Parlez-moi de votre expérience, Amine.",
        prompt: {
          darija: "Hder 3la l expérience dyalek b l imparfait : je travaillais, je servais... w goul qualités dyalek.",
          english: "Talk about your experience with imparfait: je travaillais, je servais... and your qualities.",
          francais: "Parle de ton expérience : je travaillais, je servais, et tes qualités."
        },
        keywordGroups: [
          [
            "travaillais",
            "bossais"
          ],
          [
            "cafe",
            "restaurant",
            "maroc"
          ],
          [
            "servais",
            "preparais",
            "nettoyais"
          ],
          [
            "equipe",
            "serieux",
            "ponctuel"
          ]
        ],
        tenseMarkers: [
          "travaillais",
          "servais"
        ],
        polite: "vous",
        modelFormal: "Au Maroc, je travaillais dans un café. Je servais les clients et je nettoyais les tables. J'aime travailler en équipe.",
        modelOral: "Avant, je bossais dans un café au Maroc, je servais les clients, tout ça, et j'aime bien bosser en équipe.",
        correction: {
          darija: "Sta3mel imparfait l expérience l9dima : je travaillais, je servais. Machi passé composé.",
          english: "Use imparfait for old experience: je travaillais, je servais. Not passé composé.",
          francais: "Pour l'expérience, on dit je travaillais, je servais."
        }
      },
      questions: [
        {
          q: "Où travaillait Amine au Maroc ?",
          options: [
            "Dans un petit café près de la mer",
            "Dans un hôpital",
            "Dans un bureau"
          ],
          answer: 0,
          whyDarija: "Kan kaykhdem f café sghir 9rib mn lbhar.",
          whyEn: "He worked in a small café near the sea."
        },
        {
          q: "Qu'est-ce qu'il faisait dans ce café ?",
          options: [
            "Il servait les clients et nettoyait les tables",
            "Il réparait les voitures",
            "Il enseignait le français"
          ],
          answer: 0,
          whyDarija: "Kan kayservi les clients w yneddef les tables.",
          whyEn: "He served customers and cleaned tables."
        },
        {
          q: "Quels jours Amine est disponible ?",
          options: [
            "Seulement le dimanche",
            "Du lundi au samedi",
            "Jamais le matin"
          ],
          answer: 1,
          whyDarija: "Disponible mn tnin l sebt, hata sbah bekri.",
          whyEn: "Available Monday to Saturday, even early morning."
        },
        {
          q: "Que dit Nadia à la fin ?",
          options: [
            "Elle l'appellera demain avec une proposition",
            "Il n'y a pas de travail",
            "Il doit partir"
          ],
          answer: 0,
          whyDarija: "Galet ghadi t3eyyet lih ghadda b proposition.",
          whyEn: "She said she'll call tomorrow with an offer."
        }
      ],
      keyPhrases: [
        {
          fr: "Je travaillais dans un café au Maroc.",
          oral: "Avant, je bossais dans un café au Maroc.",
          darija: "Kent kankhdem f café f lMaghrib.",
          english: "I worked in a café in Morocco."
        },
        {
          fr: "Je servais les clients tous les jours.",
          oral: "Je servais les clients tous les jours, ouais.",
          darija: "Kent kansevi les clients kol nhar.",
          english: "I served customers every day."
        },
        {
          fr: "J'aime travailler en équipe.",
          oral: "J'aime bien bosser en équipe.",
          darija: "Kanbghi nekhdem f équipe.",
          english: "I like working in a team."
        },
        {
          fr: "Je suis disponible du lundi au samedi.",
          oral: "Chuis dispo du lundi au samedi.",
          darija: "Ana disponible mn tnin l sebt.",
          english: "I'm available Monday to Saturday."
        },
        {
          fr: "J'apprends le français tous les jours.",
          oral: "J'apprends le français tous les jours, petit à petit.",
          darija: "Kant3ellem lfrançais kol nhar.",
          english: "I learn French every day."
        },
        {
          fr: "Merci beaucoup pour l'entretien.",
          oral: "Merci beaucoup pour l'entretien hein.",
          darija: "Choukran bezzaf 3la l entretien.",
          english: "Thank you very much for the interview."
        }
      ],
      vocab: [
        {
          fr: "une chemise propre",
          darija: "9amija n9iya",
          english: "a clean shirt",
          defFr: "Une chemise sans taches, pour être beau.",
          pos: "nom"
        },
        {
          fr: "servir les clients",
          darija: "ysevi les clients",
          english: "to serve customers",
          defFr: "Donner à manger et à boire aux clients.",
          pos: "verbe"
        },
        {
          fr: "nettoyer",
          darija: "yneddef",
          english: "to clean",
          defFr: "Rendre propre, sans saleté.",
          pos: "verbe"
        },
        {
          fr: "en équipe",
          darija: "f équipe / m3a jma3a",
          english: "in a team",
          defFr: "Travailler avec d'autres personnes.",
          pos: "expression"
        },
        {
          fr: "un poste",
          darija: "poste / blasa dyal khedma",
          english: "a job position",
          defFr: "Un travail précis dans une entreprise.",
          pos: "nom"
        },
        {
          fr: "le nettoyage",
          darija: "tnedif",
          english: "cleaning",
          defFr: "Le travail de rendre les lieux propres.",
          pos: "nom"
        },
        {
          fr: "un profil",
          darija: "profil dyal bnadem l khedma",
          english: "a profile",
          defFr: "Ton expérience et tes qualités pour un travail.",
          pos: "nom"
        },
        {
          fr: "une proposition",
          darija: "proposition / 3ard",
          english: "an offer",
          defFr: "Quelque chose qu'on te propose, par exemple un travail.",
          pos: "nom"
        },
        {
          fr: "fier de lui",
          darija: "fakhor b rasso",
          english: "proud of himself",
          defFr: "Content de ce qu'il a fait.",
          pos: "adjectif"
        },
        {
          fr: "une victoire",
          darija: "ntesar / victoire",
          english: "a victory",
          defFr: "Gagner quelque chose de difficile.",
          pos: "nom"
        }
      ],
      grammar: {
        title: "Imparfait pour l'expérience : je travaillais",
        note: {
          darija: "Expérience l9dima w habitude : imparfait. Je travaillais, je servais, j'aimais.",
          english: "Old experience and habits: imparfait. Je travaillais, je servais, j'aimais.",
          francais: "Avant, je travaillais, je servais, j'aimais."
        },
        linkView: "verbs"
      },
      tenses: [
        {
          form: "s'est levé",
          tense: "passeCompose",
          infinitive: "se lever",
          person: "il"
        },
        {
          form: "travaillait",
          tense: "imparfait",
          infinitive: "travailler",
          person: "il"
        },
        {
          form: "servait",
          tense: "imparfait",
          infinitive: "servir",
          person: "il"
        },
        {
          form: "nettoyait",
          tense: "imparfait",
          infinitive: "nettoyer",
          person: "il"
        },
        {
          form: "attendait",
          tense: "imparfait",
          infinitive: "attendre",
          person: "elle"
        },
        {
          form: "a parlé",
          tense: "passeCompose",
          infinitive: "parler",
          person: "il"
        },
        {
          form: "cherche",
          tense: "present",
          infinitive: "chercher",
          person: "il"
        },
        {
          form: "appellerai",
          tense: "futurSimple",
          infinitive: "appeler",
          person: "je"
        },
        {
          form: "je suis disponible",
          tense: "present",
          infinitive: "être",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "travailler en équipe",
          darija: "nekhdem f équipe",
          english: "to work in a team",
          defFr: "Travailler avec les autres."
        },
        {
          text: "tôt le matin",
          darija: "sbah bekri",
          english: "early in the morning",
          defFr: "Le matin, très tôt."
        },
        {
          text: "fier de lui",
          darija: "fakhor b rasso",
          english: "proud of himself",
          defFr: "Content de lui."
        }
      ],
      extension: {
        line: "Fort de deux années d'expérience, Amine a su convaincre la recruteuse de sa motivation.",
        question: "Avec quoi Amine a convaincu Nadia ?",
        answerHint: {
          darija: "B jouj snin expérience w motivation dyalo.",
          english: "With two years of experience and his motivation.",
          francais: "Avec son expérience et sa motivation."
        }
      }
    },
    {
      id: "emploi-contrat-salaire",
      seasonId: "saison-emploi",
      n: 4,
      titleFr: "CDI, CDD ou intérim ?",
      titleDarija: "CDI, CDD wla intérim ?",
      titleEn: "Permanent, fixed-term or temp?",
      emoji: "📝",
      scene: {
        darija: "Nadia katfesser l Amine les contrats, les horaires w salaire brut w net.",
        english: "Nadia explains contracts, hours and gross vs net salary to Amine.",
        francais: "Nadia explique les contrats, les horaires et le salaire."
      },
      paragraphs: [
        "Vendredi, Nadia appelle Amine avec une bonne nouvelle : un restaurant cherche un plongeur. « C'est une mission d'intérim de trois mois, dit-elle. Après, peut-être un CDD, et plus tard un CDI si tout va bien. » Amine écoute, mais les mots sont nouveaux.",
        "Avant, au Maroc, il travaillait sans contrat écrit. Ici, Nadia explique lentement : le CDI est un contrat sans date de fin, le CDD a une date de fin, et l'intérim passe par l'agence, mission par mission. Amine note tout dans son cahier.",
        "« Les horaires : du lundi au vendredi, de neuf heures à quinze heures, avec une pause. Le salaire est de mille huit cents euros brut, environ mille quatre cents net. » Amine demande : « Brut et net, c'est quoi la différence ? » Nadia sourit et explique simplement.",
        "Le soir, Amine a expliqué tout à Khaoula comme un professeur. Elle rit : « Monsieur le spécialiste des contrats ! » Lundi, il signera le contrat à l'agence et il commencera mardi. Il est stressé, mais il comprend enfin les règles du jeu."
      ],
      dialogue: [
        {
          speaker: "Nadia",
          formal: "C'est une mission d'intérim de trois mois, dans un restaurant.",
          oral: "C'est une mission d'intérim, trois mois, dans un resto.",
          darija: "Hadi mission intérim dyal tlata chhor f restaurant.",
          english: "It's a three-month temp assignment in a restaurant.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Excusez-moi, le salaire brut et le salaire net, c'est quoi la différence ?",
          oral: "Pardon, brut et net, c'est quoi la différence exactement ?",
          darija: "Smeh liya, salaire brut w net, ach lfar9 ?",
          english: "Sorry, what's the difference between gross and net salary?",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Nadia",
          formal: "Le net, c'est l'argent que vous recevez sur votre compte.",
          oral: "Le net, c'est ce que vous touchez vraiment, sur votre compte quoi.",
          darija: "Net howa lflous li kaywslek l compte dyalek.",
          english: "Net is the money you receive in your account.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, je comprends. Et les horaires, je commence à quelle heure ?",
          oral: "Ok je vois. Et les horaires, je commence à quelle heure moi ?",
          darija: "Safi fhemt. W les horaires, f achmen sa3a kanbda ?",
          english: "OK, I understand. And the hours, what time do I start?",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Amine ne connaît pas « brut » et « net ». Que fait-il ?",
          prompt: {
            darija: "Amine ma kay3refch brut w net. Ach ydir ?",
            english: "Amine doesn't know gross and net. What does he do?",
            francais: "Il ne connaît pas ces mots. Que fait-il ?"
          },
          options: [
            {
              text: "Il pose la question poliment à Nadia.",
              outcome: {
                darija: "Ysouwel b adab, ghadi yfhem 9bel ma ysini.",
                english: "Asking politely means he understands before signing.",
                francais: "Il pose la question. C'est bien."
              },
              good: true
            },
            {
              text: "Il signe sans comprendre.",
              outcome: {
                darija: "Ysini bla ma yfhem, risque kbir.",
                english: "Signing without understanding is risky.",
                francais: "Signer sans comprendre est dangereux."
              }
            },
            {
              text: "Il dit oui et il demande à Khaoula après.",
              outcome: {
                darija: "Ygoul ah w ysouwel Khaoula men be3d, walakin Nadia hiya spécialiste.",
                english: "Saying yes then asking Khaoula later: Nadia is the specialist.",
                francais: "Nadia peut expliquer mieux."
              }
            }
          ]
        },
        {
          promptFr: "On lui propose une mission d'intérim de trois mois. Que répond-il ?",
          prompt: {
            darija: "Kay9ter7o 3lih mission intérim tlata chhor. Ach yjawb ?",
            english: "He's offered a three-month temp mission. What does he say?",
            francais: "On lui propose trois mois d'intérim. Que répond-il ?"
          },
          options: [
            {
              text: "Il accepte et il demande les horaires et le salaire.",
              outcome: {
                darija: "Y9bel w ysouwel 3la horaires w salaire : jawab kamel.",
                english: "Accepting and asking hours and salary: complete.",
                francais: "Il accepte et il pose des questions."
              },
              good: true
            },
            {
              text: "Il refuse parce que ce n'est pas un CDI tout de suite.",
              outcome: {
                darija: "Yrefed mission, ghadi yb9a bla khedma.",
                english: "Refusing means staying without work.",
                francais: "Il reste sans travail."
              }
            },
            {
              text: "Il ne répond pas pendant une semaine.",
              outcome: {
                darija: "Bla jawab, mission ghadi tmchi l chi hed akhor.",
                english: "No reply and the mission goes to someone else.",
                francais: "La mission part chez un autre."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Nadia",
        npcLine: "La mission commence mardi, de neuf heures à quinze heures. Ça vous va ?",
        prompt: {
          darija: "Jawb w souwel 3la salaire net w les horaires, b adab w vous.",
          english: "Reply and ask about net salary and hours, politely with vous.",
          francais: "Réponds et demande le salaire net et les horaires, avec vous."
        },
        keywordGroups: [
          [
            "oui",
            "d'accord",
            "parfait"
          ],
          [
            "salaire",
            "net",
            "brut"
          ],
          [
            "horaires",
            "heure",
            "pause"
          ],
          [
            "merci"
          ]
        ],
        tenseMarkers: [
          "merci"
        ],
        polite: "vous",
        modelFormal: "Oui, d'accord, ça me va. Excusez-moi, le salaire net, c'est combien ? Et il y a une pause ? Merci beaucoup.",
        modelOral: "Oui ça me va, mais le net c'est combien exactement ? Y'a une pause ou pas ? Merci hein.",
        correction: {
          darija: "Souwel 3la salaire net, horaires w pause 9bel ma tsini ay contrat.",
          english: "Ask about net salary, hours and break before signing any contract.",
          francais: "Demande le salaire net, les horaires et la pause avant de signer."
        }
      },
      questions: [
        {
          q: "Quelle mission Nadia propose à Amine ?",
          options: [
            "Plongeur en intérim, trois mois",
            "Directeur d'hôtel",
            "Chauffeur de taxi"
          ],
          answer: 0,
          whyDarija: "Mission plongeur f restaurant, intérim tlata chhor.",
          whyEn: "A dishwasher temp mission in a restaurant, three months."
        },
        {
          q: "C'est quoi un CDI ?",
          options: [
            "Un contrat sans date de fin",
            "Un contrat d'un jour",
            "Un papier pour la banque"
          ],
          answer: 0,
          whyDarija: "CDI contrat bla date dyal tsali.",
          whyEn: "A CDI is a contract with no end date."
        },
        {
          q: "Le salaire net, c'est quoi ?",
          options: [
            "L'argent reçu sur le compte",
            "L'argent avant les charges",
            "Le prix du restaurant"
          ],
          answer: 0,
          whyDarija: "Net howa li kaywsel l compte.",
          whyEn: "Net is what arrives in the account."
        },
        {
          q: "Quand Amine signera le contrat ?",
          options: [
            "Lundi, à l'agence",
            "Dans un mois",
            "Jamais"
          ],
          answer: 0,
          whyDarija: "Ghadi ysini tnin f l agence w ybda tlat.",
          whyEn: "He'll sign Monday at the agency and start Tuesday."
        }
      ],
      keyPhrases: [
        {
          fr: "C'est un CDI ou un CDD ?",
          oral: "C'est un CDI ou un CDD, ça ?",
          darija: "Hada CDI wla CDD ?",
          english: "Is it a permanent or fixed-term contract?"
        },
        {
          fr: "Le salaire brut et le salaire net, c'est quoi la différence ?",
          oral: "Brut et net, c'est quoi la différence ?",
          darija: "Brut w net, ach lfar9 ?",
          english: "What's the difference between gross and net?"
        },
        {
          fr: "Quels sont les horaires, s'il vous plaît ?",
          oral: "C'est quoi les horaires exactement ?",
          darija: "Ach homa les horaires 3afak ?",
          english: "What are the working hours, please?"
        },
        {
          fr: "Il y a une pause à midi ?",
          oral: "Y'a une pause à midi ou pas ?",
          darija: "Kayna pause f midi ?",
          english: "Is there a lunch break?"
        },
        {
          fr: "Je commence à quelle heure ?",
          oral: "Je commence à quelle heure, moi ?",
          darija: "F achmen sa3a kanbda ?",
          english: "What time do I start?"
        },
        {
          fr: "Je vais signer le contrat lundi.",
          oral: "Je signe le contrat lundi, c'est ça ?",
          darija: "Ghadi nsini contrat nhar tnin.",
          english: "I'll sign the contract on Monday."
        }
      ],
      vocab: [
        {
          fr: "un contrat",
          darija: "contrat / 3a9d",
          english: "a contract",
          defFr: "Un papier officiel entre toi et l'entreprise.",
          pos: "nom"
        },
        {
          fr: "le CDI",
          darija: "CDI, contrat bla nihaya",
          english: "permanent contract",
          defFr: "Un contrat de travail sans date de fin.",
          pos: "nom"
        },
        {
          fr: "le CDD",
          darija: "CDD, contrat b date nihaya",
          english: "fixed-term contract",
          defFr: "Un contrat de travail avec une date de fin.",
          pos: "nom"
        },
        {
          fr: "l'intérim",
          darija: "intérim / khedma mo2a9ata b agence",
          english: "temp work",
          defFr: "Travailler par une agence, mission par mission.",
          pos: "nom"
        },
        {
          fr: "une mission",
          darija: "mission / khedma mo2a9ata",
          english: "an assignment",
          defFr: "Un travail pour un temps précis.",
          pos: "nom"
        },
        {
          fr: "les horaires",
          darija: "les horaires / aw9at lkhedma",
          english: "working hours",
          defFr: "Les heures de début et de fin du travail.",
          pos: "nom"
        },
        {
          fr: "le salaire brut",
          darija: "salaire brut, 9bel les charges",
          english: "gross salary",
          defFr: "Le salaire avant les charges et les impôts.",
          pos: "nom"
        },
        {
          fr: "le salaire net",
          darija: "salaire net, li kaywsel l compte",
          english: "net salary",
          defFr: "L'argent que tu reçois vraiment sur ton compte.",
          pos: "nom"
        },
        {
          fr: "une pause",
          darija: "pause / istiraha",
          english: "a break",
          defFr: "Un moment sans travail, pour manger ou respirer.",
          pos: "nom"
        },
        {
          fr: "signer",
          darija: "ysini / ywe99e3",
          english: "to sign",
          defFr: "Écrire ton nom sur un papier officiel.",
          pos: "verbe"
        }
      ],
      grammar: {
        title: "Poser des questions polies : c'est quoi… ?",
        note: {
          darija: "Souwel b adab : excusez-moi, c'est quoi la différence ? Ma tkhafch tsouwel.",
          english: "Ask politely: excusez-moi, c'est quoi la différence ? Don't be afraid to ask.",
          francais: "Excusez-moi, c'est quoi la différence ? C'est poli."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "appelle",
          tense: "present",
          infinitive: "appeler",
          person: "elle"
        },
        {
          form: "travaillait",
          tense: "imparfait",
          infinitive: "travailler",
          person: "il"
        },
        {
          form: "explique",
          tense: "present",
          infinitive: "expliquer",
          person: "elle"
        },
        {
          form: "note",
          tense: "present",
          infinitive: "noter",
          person: "il"
        },
        {
          form: "demande",
          tense: "present",
          infinitive: "demander",
          person: "il"
        },
        {
          form: "a expliqué",
          tense: "passeCompose",
          infinitive: "expliquer",
          person: "elle"
        },
        {
          form: "signera",
          tense: "futurSimple",
          infinitive: "signer",
          person: "il"
        },
        {
          form: "commencera",
          tense: "futurSimple",
          infinitive: "commencer",
          person: "il"
        },
        {
          form: "je comprends",
          tense: "present",
          infinitive: "comprendre",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "mission par mission",
          darija: "mission b mission",
          english: "assignment by assignment",
          defFr: "Une mission, puis une autre."
        },
        {
          text: "les règles du jeu",
          darija: "9awa3id llo3ba",
          english: "the rules of the game",
          defFr: "Comment les choses marchent."
        },
        {
          text: "tout va bien",
          darija: "kolchi mzyan",
          english: "everything goes well",
          defFr: "Il n'y a pas de problème."
        }
      ],
      extension: {
        line: "À l'issue de cette première mission, un contrat à durée indéterminée pourrait lui être proposé.",
        question: "Qu'est-ce qui pourrait arriver après la mission ?",
        answerHint: {
          darija: "Y9der ykoun 3ndo CDI men be3d mission ila khdem mzyan.",
          english: "He could get a permanent contract after the mission if he works well.",
          francais: "Après la mission, peut-être un CDI."
        }
      }
    },
    {
      id: "emploi-documents",
      seasonId: "saison-emploi",
      n: 5,
      titleFr: "Les documents : RIB et papiers",
      titleDarija: "Les documents : RIB w lwra9",
      titleEn: "Documents: bank details and papers",
      emoji: "🪪",
      scene: {
        darija: "Amine f l agence kay3ti les documents : RIB, carte vitale, titre de séjour.",
        english: "Amine at the agency giving documents: RIB, health card, residence permit.",
        francais: "Amine donne ses documents à l'agence : RIB, carte vitale, titre de séjour."
      },
      paragraphs: [
        "Lundi matin, Amine arrive à l'agence avec un grand dossier bleu. Dedans, il y a son passeport, son titre de séjour, sa carte vitale et son RIB. Avant, il gardait tous ses papiers dans un sac en plastique, en désordre.",
        "Nadia a vérifié chaque document lentement. « Il me faut aussi un justificatif de domicile, par exemple une facture d'électricité », dit-elle. Amine cherche dans son dossier. Ouf, la facture est là, pliée en quatre, entre deux photos de famille.",
        "« Et pour le salaire, on vous paiera par virement, à la fin du mois », explique Nadia. Amine demande poliment : « Si j'ai un problème avec mes papiers, je peux vous appeler ? » Nadia sourit : « Bien sûr, on est là pour vous aider. »",
        "En sortant, Amine range ses documents dans des pochettes de couleurs différentes. Demain, il commencera le travail au restaurant. Il enverra une photo de son dossier à Khaoula, avec le message : « Monsieur organisé est prêt ! »"
      ],
      dialogue: [
        {
          speaker: "Nadia",
          formal: "Il me faut votre RIB et votre carte vitale, s'il vous plaît.",
          oral: "Il me faut votre RIB et votre carte vitale, vous les avez ?",
          darija: "Khassni RIB w carte vitale dyalek 3afak.",
          english: "I need your bank details (RIB) and health card, please.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Voici mon RIB, ma carte vitale et mon titre de séjour.",
          oral: "Voilà, mon RIB, ma carte vitale, mon titre de séjour, tout est là.",
          darija: "Ha RIB, carte vitale w titre de séjour dyali.",
          english: "Here are my RIB, health card and residence permit.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Nadia",
          formal: "On vous paiera par virement, à la fin du mois.",
          oral: "On vous paie par virement, fin du mois, ça vous va ?",
          darija: "Ghadi nkhellsouk b virement f akhir chhar.",
          english: "We'll pay you by bank transfer at the end of the month.",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        },
        {
          speaker: "Amine",
          formal: "Si j'ai un problème avec mes papiers, je peux vous appeler ?",
          oral: "Si j'ai un souci avec mes papiers, je peux vous appeler ou pas ?",
          darija: "Ila kan 3ndi mochkil f lwra9, n9der n3eyyet lik ?",
          english: "If I have a problem with my papers, can I call you?",
          register: {
            darija: "M3a recruteur wla chef wla chi hed ma kat3rfouch : sta3mel vous w phrases kamlin. L oral ghir m3a shab.",
            english: "With a recruiter, boss or stranger: use vous and full sentences. Spoken contractions are for friends.",
            francais: "Avec un recruteur ou un chef, on dit vous et des phrases complètes. Les contractions sont pour les amis."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Nadia demande un justificatif de domicile. Amine ne sait pas ce que c'est.",
          prompt: {
            darija: "Nadia katleb justificatif de domicile. Amine ma 3refch ach howa.",
            english: "Nadia asks for proof of address. Amine doesn't know what it is.",
            francais: "Nadia demande un justificatif. Amine ne connaît pas ce mot."
          },
          options: [
            {
              text: "Il demande : « Pardon, c'est quoi un justificatif de domicile ? »",
              outcome: {
                darija: "Ysouwel b adab, Nadia ghadi tfesser lih b mital.",
                english: "Asking politely, Nadia will explain with an example.",
                francais: "Il demande poliment, Nadia explique."
              },
              good: true
            },
            {
              text: "Il dit oui, mais il n'apporte rien.",
              outcome: {
                darija: "Ygoul ah bla ma yjib walo, dossier ghadi yb9a na9es.",
                english: "Saying yes and bringing nothing leaves the file incomplete.",
                francais: "Le dossier reste incomplet."
              }
            },
            {
              text: "Il apporte toutes ses photos de famille.",
              outcome: {
                darija: "Photos ma homach justificatif, walakin Nadia ghadi tdehk.",
                english: "Photos aren't proof of address, though Nadia will laugh.",
                francais: "Les photos ne sont pas un justificatif."
              }
            }
          ]
        },
        {
          promptFr: "Comment ranger ses documents importants ?",
          prompt: {
            darija: "Kifach yneddem les documents mohimin ?",
            english: "How should he organise important documents?",
            francais: "Comment ranger ses documents ?"
          },
          options: [
            {
              text: "Dans un dossier, avec des copies en photo sur le téléphone.",
              outcome: {
                darija: "Dossier + copies f téléphone : ila da3 chi haja, kayn copie.",
                english: "Folder plus phone photos: if something is lost, there's a copy.",
                francais: "Un dossier et des copies, c'est sûr."
              },
              good: true
            },
            {
              text: "Dans un sac en plastique, en désordre.",
              outcome: {
                darija: "Sac plastique w désordre : ghadi ytlef lwra9.",
                english: "A plastic bag in disorder: papers get lost.",
                francais: "En désordre, on perd les papiers."
              }
            },
            {
              text: "Il les laisse chez un ami qu'il connaît peu.",
              outcome: {
                darija: "Ykhelli lwra9 3nd sahb ma kay3rfouch mzyan, risque.",
                english: "Leaving papers with a near-stranger is risky.",
                francais: "C'est risqué."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Nadia",
        npcLine: "Vous avez tous vos documents avec vous ?",
        prompt: {
          darija: "Goul ach 3ndek : RIB, carte vitale, titre de séjour, justificatif. B adab.",
          english: "Say what you have: RIB, health card, residence permit, proof of address. Politely.",
          francais: "Dis tes documents : RIB, carte vitale, titre de séjour, justificatif."
        },
        keywordGroups: [
          [
            "rib"
          ],
          [
            "carte vitale"
          ],
          [
            "titre de sejour",
            "passeport"
          ],
          [
            "justificatif",
            "facture",
            "domicile"
          ]
        ],
        tenseMarkers: [
          "voici",
          "j'ai"
        ],
        polite: "vous",
        modelFormal: "Oui, voici mon RIB, ma carte vitale, mon titre de séjour et un justificatif de domicile.",
        modelOral: "Oui oui, tout est là : RIB, carte vitale, titre de séjour, et la facture pour le domicile.",
        correction: {
          darija: "Jib les documents kamlin f dossier wa7ed, w goul smiyathom wa7ed b wa7ed.",
          english: "Bring all documents in one folder and name them one by one.",
          francais: "Apporte tout dans un dossier et nomme chaque document."
        }
      },
      questions: [
        {
          q: "Qu'est-ce qu'il y a dans le dossier bleu ?",
          options: [
            "Passeport, titre de séjour, carte vitale, RIB",
            "Des vêtements",
            "Des recettes de cuisine"
          ],
          answer: 0,
          whyDarija: "Dossier fih passeport, titre de séjour, carte vitale w RIB.",
          whyEn: "The folder has passport, residence permit, health card and RIB."
        },
        {
          q: "Quel document Nadia demande en plus ?",
          options: [
            "Un justificatif de domicile",
            "Un diplôme de cuisine",
            "Une lettre d'amour"
          ],
          answer: 0,
          whyDarija: "Tlebat justificatif de domicile, bhal facture électricité.",
          whyEn: "She asked for proof of address, like an electricity bill."
        },
        {
          q: "Comment Amine recevra son salaire ?",
          options: [
            "En espèces dans une enveloppe",
            "Par virement, à la fin du mois",
            "En plats du restaurant"
          ],
          answer: 1,
          whyDarija: "Salaire b virement f akhir chhar.",
          whyEn: "Salary by transfer at the end of the month."
        },
        {
          q: "Que fera Amine demain ?",
          options: [
            "Il commencera le travail au restaurant",
            "Il partira en vacances",
            "Il changera de ville"
          ],
          answer: 0,
          whyDarija: "Ghadda ghadi ybda lkhedma f restaurant.",
          whyEn: "Tomorrow he starts work at the restaurant."
        }
      ],
      keyPhrases: [
        {
          fr: "Voici mon RIB et ma carte vitale.",
          oral: "Voilà mon RIB, ma carte vitale, tout ça.",
          darija: "Ha RIB w carte vitale dyali.",
          english: "Here are my RIB and health card."
        },
        {
          fr: "Il me faut un justificatif de domicile.",
          oral: "Il me faut un justificatif de domicile, c'est ça ?",
          darija: "Khassni justificatif de domicile.",
          english: "I need proof of address."
        },
        {
          fr: "On me paiera par virement à la fin du mois.",
          oral: "On me paie par virement, fin du mois.",
          darija: "Ghadi nkhelles b virement f akhir chhar.",
          english: "I'll be paid by transfer at the end of the month."
        },
        {
          fr: "Si j'ai un problème, je peux vous appeler ?",
          oral: "Si j'ai un souci, je peux vous appeler ?",
          darija: "Ila kan mochkil, n9der n3eyyet lik ?",
          english: "If I have a problem, can I call you?"
        },
        {
          fr: "Mes documents sont dans ce dossier.",
          oral: "Tout est dans ce dossier, là.",
          darija: "Les documents dyali f had dossier.",
          english: "My documents are in this folder."
        },
        {
          fr: "Vous pouvez vérifier, s'il vous plaît ?",
          oral: "Vous pouvez vérifier, s'il vous plaît ? J'ai un doute là.",
          darija: "T9der tvérifi 3afak ?",
          english: "Can you check, please?"
        }
      ],
      vocab: [
        {
          fr: "le RIB",
          darija: "RIB, numéro dyal compte bancaire",
          english: "bank account details",
          defFr: "Un papier avec le numéro de ton compte en banque.",
          pos: "nom"
        },
        {
          fr: "la carte vitale",
          darija: "carte vitale dyal santé",
          english: "health insurance card",
          defFr: "La carte pour la santé et le médecin en France.",
          pos: "nom"
        },
        {
          fr: "le titre de séjour",
          darija: "titre de séjour / i9ama",
          english: "residence permit",
          defFr: "Le papier officiel pour vivre en France.",
          pos: "nom"
        },
        {
          fr: "un justificatif de domicile",
          darija: "wathi9a dyal sakan",
          english: "proof of address",
          defFr: "Un papier qui montre ton adresse, par exemple une facture.",
          pos: "nom"
        },
        {
          fr: "une facture",
          darija: "facture",
          english: "a bill",
          defFr: "Un papier qui dit combien tu dois payer.",
          pos: "nom"
        },
        {
          fr: "un virement",
          darija: "virement / tahwil",
          english: "a bank transfer",
          defFr: "Envoyer de l'argent d'un compte à un autre.",
          pos: "nom"
        },
        {
          fr: "vérifier",
          darija: "yt7a99e9 / yvérifi",
          english: "to check",
          defFr: "Regarder si c'est correct.",
          pos: "verbe"
        },
        {
          fr: "ranger",
          darija: "yneddem / yrteb",
          english: "to tidy / organise",
          defFr: "Mettre chaque chose à sa place.",
          pos: "verbe"
        },
        {
          fr: "en désordre",
          darija: "mkhawwed / bla tartib",
          english: "in a mess",
          defFr: "Pas rangé, tout mélangé.",
          pos: "expression"
        },
        {
          fr: "une pochette",
          darija: "pochette / jib sghir l lwra9",
          english: "a folder sleeve",
          defFr: "Un petit sac plat pour ranger les papiers.",
          pos: "nom"
        }
      ],
      grammar: {
        title: "Il me faut + document : demander ce qu'il faut",
        note: {
          darija: "Il me faut = khassni. Il me faut votre RIB. Souwel : qu'est-ce qu'il vous faut ?",
          english: "Il me faut = I need. Il me faut votre RIB. Ask: qu'est-ce qu'il vous faut ?",
          francais: "Il me faut votre RIB : j'ai besoin de votre RIB."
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
          form: "gardait",
          tense: "imparfait",
          infinitive: "garder",
          person: "il"
        },
        {
          form: "cherche",
          tense: "present",
          infinitive: "chercher",
          person: "il"
        },
        {
          form: "a vérifié",
          tense: "passeCompose",
          infinitive: "vérifier",
          person: "elle"
        },
        {
          form: "paiera",
          tense: "futurSimple",
          infinitive: "payer",
          person: "on"
        },
        {
          form: "commencera",
          tense: "futurSimple",
          infinitive: "commencer",
          person: "il"
        },
        {
          form: "enverra",
          tense: "futurSimple",
          infinitive: "envoyer",
          person: "il"
        },
        {
          form: "je peux",
          tense: "present",
          infinitive: "pouvoir",
          person: "je"
        },
        {
          form: "range",
          tense: "present",
          infinitive: "ranger",
          person: "il"
        }
      ],
      expressions: [
        {
          text: "en désordre",
          darija: "bla tartib",
          english: "in a mess",
          defFr: "Pas rangé."
        },
        {
          text: "à la fin du mois",
          darija: "f akhir chhar",
          english: "at the end of the month",
          defFr: "Les derniers jours du mois."
        },
        {
          text: "pliée en quatre",
          darija: "mtniya 3la rb3a",
          english: "folded in four",
          defFr: "Pliée en quatre morceaux."
        }
      ],
      extension: {
        line: "L'ensemble des pièces justificatives devra être fourni avant la prise de poste.",
        question: "Quand faut-il donner les documents ?",
        answerHint: {
          darija: "9bel ma tbda lkhedma, khass les documents kamlin.",
          english: "Before starting the job, all documents are needed.",
          francais: "Avant de commencer le travail."
        }
      }
    },
    {
      id: "emploi-premier-jour",
      seasonId: "saison-emploi",
      n: 6,
      titleFr: "Premier jour de travail",
      titleDarija: "Awel nhar dyal lkhedma",
      titleEn: "First day at work",
      emoji: "🌅",
      scene: {
        darija: "Amine kaywssel l restaurant bekri. Chef Karim w collègues kaysta9bloh.",
        english: "Amine arrives early at the restaurant. Chef Karim and colleagues welcome him.",
        francais: "Amine arrive tôt au restaurant. Le chef Karim l'accueille."
      },
      paragraphs: [
        "Mardi matin, Amine arrive au restaurant à huit heures et demie, une demi-heure en avance. Avant, il rêvait de ce moment dans sa petite chambre. Aujourd'hui, c'est réel : il a un travail, un planning et une équipe qui l'attend.",
        "Le chef Karim lui serre la main : « Bienvenue Amine ! Ici, on se dit tu. Je te présente Yassine, ton collègue. » Yassine sourit et lui montre les vestiaires, la cuisine et la machine à laver la vaisselle. Tout va vite, mais Amine écoute bien.",
        "À midi, le restaurant est plein et Amine court partout avec les assiettes propres. Soudain, un client l'appelle : « Monsieur, l'addition, s'il vous plaît ! » Amine a paniqué deux secondes, puis il appelle Yassine avec le sourire. Le client rit gentiment.",
        "Le soir, Karim lui dit : « Bon premier jour, Amine. Demain, tu commenceras à neuf heures. » Amine rentre chez lui fatigué mais fier. Il appellera sa famille au Maroc et il dira : « Ça y est, j'ai commencé ! »"
      ],
      dialogue: [
        {
          speaker: "Karim",
          formal: "Bienvenue Amine, je te présente Yassine, ton collègue.",
          oral: "Allez, bienvenue Amine ! Ça c'est Yassine, ton collègue, vous allez bosser ensemble.",
          darija: "Merhba Amine, kan9eddem lik Yassine, collègue dyalek.",
          english: "Welcome Amine, this is Yassine, your colleague.",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Amine",
          formal: "Merci chef, je suis content de commencer aujourd'hui.",
          oral: "Merci chef, chuis content de commencer aujourd'hui, vraiment.",
          darija: "Choukran chef, ana ferhan nbda lyom.",
          english: "Thank you chef, I'm happy to start today.",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Yassine",
          formal: "Tu vas voir, ici on s'aide tous, c'est une équipe.",
          oral: "Tu vas voir, ici on s'aide tous hein, t'es pas tout seul.",
          darija: "Ghadi tchouf, hna kant3awnou kamlin, hna équipe.",
          english: "You'll see, here we all help each other, it's a team.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, et demain je commence à quelle heure ?",
          oral: "Ok, et demain je commence à quelle heure, moi ?",
          darija: "Safi, w ghadda f achmen sa3a kanbda ?",
          english: "OK, and tomorrow what time do I start?",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Un client demande l'addition à Amine, le plongeur. Que fait-il ?",
          prompt: {
            darija: "Client kaytleb l addition mn Amine plongeur. Ach ydir ?",
            english: "A customer asks Amine the dishwasher for the bill. What does he do?",
            francais: "Un client demande l'addition. Que fait Amine ?"
          },
          options: [
            {
              text: "Il sourit et il appelle Yassine ou le serveur.",
              outcome: {
                darija: "Ybtessem w y3eyyet l Yassine : ahsan jawab, bla panique.",
                english: "Smiling and calling Yassine: best answer, no panic.",
                francais: "Il sourit et appelle un collègue."
              },
              good: true
            },
            {
              text: "Il dit au client de payer la vaisselle.",
              outcome: {
                darija: "Ygoul l client ykhelles la vaisselle, ghadi ydehk walakin machi jawab.",
                english: "Telling the customer to pay for dishes is a joke, not an answer.",
                francais: "Ce n'est pas la bonne réponse."
              }
            },
            {
              text: "Il court se cacher dans la cuisine.",
              outcome: {
                darija: "Yehreb l cuisine, client ghadi yb9a kaytsenna.",
                english: "Hiding in the kitchen leaves the customer waiting.",
                francais: "Le client attend toujours."
              }
            }
          ]
        },
        {
          promptFr: "C'est le premier jour. Comment bien commencer ?",
          prompt: {
            darija: "Awel nhar. Kifach ybda mzyan ?",
            english: "It's the first day. How to start well?",
            francais: "Premier jour : comment bien commencer ?"
          },
          options: [
            {
              text: "Arriver en avance, écouter, poser des questions.",
              outcome: {
                darija: "Ywssel bekri, ysme3 w ysouwel : hada howa sirr.",
                english: "Arriving early, listening, asking questions: that's the secret.",
                francais: "En avance, écouter, demander."
              },
              good: true
            },
            {
              text: "Arriver en retard le premier jour.",
              outcome: {
                darija: "Ywssel m3ettel awel nhar, impression khayba.",
                english: "Arriving late on day one gives a bad impression.",
                francais: "En retard, mauvaise impression."
              }
            },
            {
              text: "Ne parler à personne toute la journée.",
              outcome: {
                darija: "Ma yheder m3a hadd, équipe ma ghadi t3awnoch.",
                english: "Talking to nobody means the team can't help.",
                francais: "Sans parler, pas d'aide."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Karim",
        npcLine: "Alors Amine, c'est ton premier jour. Tu te sens comment ?",
        prompt: {
          darija: "Goul l chef belli nta ferhan, fatigué chwiya, w ghadi tet3ellem b zerba.",
          english: "Tell the chef you're happy, a bit tired, and will learn fast.",
          francais: "Dis au chef : content, un peu fatigué, tu vas apprendre vite."
        },
        keywordGroups: [
          [
            "content",
            "heureux",
            "fier"
          ],
          [
            "fatigue",
            "un peu"
          ],
          [
            "apprendre",
            "vite",
            "apprendrai"
          ],
          [
            "merci",
            "chef"
          ]
        ],
        tenseMarkers: [
          "je suis",
          "merci"
        ],
        polite: "tu",
        modelFormal: "Je suis content et fier, chef. Un peu fatigué, mais je vais apprendre vite. Merci pour votre aide.",
        modelOral: "Chuis content chef, un peu fatigué mais ça va, je vais apprendre vite, merci hein.",
        correction: {
          darija: "Goul sentiment dyalek + ach ghadi tdir ghadda. Phrase 9sira w wadha.",
          english: "Say how you feel plus what you'll do tomorrow. Short and clear.",
          francais: "Dis ton sentiment et ce que tu feras demain."
        }
      },
      questions: [
        {
          q: "À quelle heure Amine arrive au restaurant ?",
          options: [
            "À huit heures et demie, en avance",
            "À midi, en retard",
            "Le soir"
          ],
          answer: 0,
          whyDarija: "Wsel f tmanya w nos, nos sa3a bekri.",
          whyEn: "He arrived at 8:30, half an hour early."
        },
        {
          q: "Qui est Yassine ?",
          options: [
            "Le client",
            "Le collègue d'Amine",
            "Le directeur de l'agence"
          ],
          answer: 1,
          whyDarija: "Yassine howa collègue dyal Amine.",
          whyEn: "Yassine is Amine's colleague."
        },
        {
          q: "Qu'est-ce qu'un client demande à Amine ?",
          options: [
            "L'addition",
            "Un café gratuit",
            "Son numéro de téléphone"
          ],
          answer: 0,
          whyDarija: "Client tleb l addition, w Amine 3eyyet l Yassine.",
          whyEn: "The customer asked for the bill; Amine called Yassine."
        },
        {
          q: "Comment Amine rentre chez lui le soir ?",
          options: [
            "Triste et fâché",
            "Fatigué mais fier",
            "Il ne rentre pas"
          ],
          answer: 1,
          whyDarija: "Rje3 3ayyan walakin fakhor b rasso.",
          whyEn: "He went home tired but proud."
        }
      ],
      keyPhrases: [
        {
          fr: "C'est mon premier jour de travail.",
          oral: "C'est mon premier jour aujourd'hui.",
          darija: "Hada awel nhar dyal lkhedma dyali.",
          english: "It's my first day of work."
        },
        {
          fr: "Je suis content de commencer.",
          oral: "Chuis content de commencer, vraiment.",
          darija: "Ana ferhan nbda.",
          english: "I'm happy to start."
        },
        {
          fr: "Vous pouvez me montrer, s'il vous plaît ?",
          oral: "Tu peux me montrer comment on fait ?",
          darija: "T9der twerrini 3afak ?",
          english: "Can you show me, please?"
        },
        {
          fr: "Demain, je commence à neuf heures.",
          oral: "Demain je commence à neuf heures, c'est ça ?",
          darija: "Ghadda kanbda f tes3oud.",
          english: "Tomorrow I start at nine."
        },
        {
          fr: "On s'aide tous, c'est une équipe.",
          oral: "Ici on s'aide tous hein.",
          darija: "Kant3awnou kamlin, hna équipe.",
          english: "We all help each other, it's a team."
        },
        {
          fr: "Ça y est, j'ai commencé !",
          oral: "Ça y est, chuis dedans, j'ai commencé !",
          darija: "Safí, bdit !",
          english: "That's it, I've started!"
        }
      ],
      vocab: [
        {
          fr: "un planning",
          darija: "planning dyal lkhedma",
          english: "a schedule",
          defFr: "Le papier avec les jours et les heures de travail.",
          pos: "nom"
        },
        {
          fr: "un collègue",
          darija: "collègue / sahbek f lkhedma",
          english: "a colleague",
          defFr: "Une personne qui travaille avec toi.",
          pos: "nom"
        },
        {
          fr: "les vestiaires",
          darija: "vestiaires / blasa dyal tbdel",
          english: "the changing rooms",
          defFr: "L'endroit où on change de vêtements au travail.",
          pos: "nom"
        },
        {
          fr: "la vaisselle",
          darija: "la vaisselle / lma3en",
          english: "the dishes",
          defFr: "Les assiettes, verres et couverts sales ou propres.",
          pos: "nom"
        },
        {
          fr: "une assiette propre",
          darija: "tbesil n9i",
          english: "a clean plate",
          defFr: "Une assiette lavée, prête pour un client.",
          pos: "nom"
        },
        {
          fr: "l'addition",
          darija: "l addition / la facture dyal restaurant",
          english: "the bill",
          defFr: "Le papier avec le prix à payer au restaurant.",
          pos: "nom"
        },
        {
          fr: "serrer la main",
          darija: "ysellem b lyed",
          english: "to shake hands",
          defFr: "Dire bonjour avec la main.",
          pos: "expression"
        },
        {
          fr: "en avance",
          darija: "9bel lwa9t",
          english: "early",
          defFr: "Avant l'heure prévue.",
          pos: "expression"
        },
        {
          fr: "fier",
          darija: "fakhor",
          english: "proud",
          defFr: "Content de ce que tu as fait.",
          pos: "adjectif"
        },
        {
          fr: "rêver de",
          darija: "yehlem b",
          english: "to dream of",
          defFr: "Penser à quelque chose de beau, la nuit ou le jour.",
          pos: "verbe"
        }
      ],
      grammar: {
        title: "Tu avec les collègues, vous avec les clients",
        note: {
          darija: "M3a collègues tu, m3a clients w recruteur vous. Chef kaygoul tu f cuisine.",
          english: "Tu with colleagues, vous with customers and recruiters. The chef uses tu in the kitchen.",
          francais: "Tu avec les collègues, vous avec les clients."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "arrive",
          tense: "present",
          infinitive: "arriver",
          person: "il"
        },
        {
          form: "rêvait",
          tense: "imparfait",
          infinitive: "rêver",
          person: "il"
        },
        {
          form: "attend",
          tense: "present",
          infinitive: "attendre",
          person: "elle"
        },
        {
          form: "a paniqué",
          tense: "passeCompose",
          infinitive: "paniquer",
          person: "il"
        },
        {
          form: "montre",
          tense: "present",
          infinitive: "montrer",
          person: "il"
        },
        {
          form: "court",
          tense: "present",
          infinitive: "courir",
          person: "il"
        },
        {
          form: "commenceras",
          tense: "futurSimple",
          infinitive: "commencer",
          person: "tu"
        },
        {
          form: "appellera",
          tense: "futurSimple",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "je suis content",
          tense: "present",
          infinitive: "être",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "en avance",
          darija: "bekri 9bel lwa9t",
          english: "early",
          defFr: "Avant l'heure."
        },
        {
          text: "ça y est",
          darija: "safi, tsala w bda",
          english: "that's it",
          defFr: "C'est fait, ça commence."
        },
        {
          text: "fatigué mais fier",
          darija: "3ayyan walakin fakhor",
          english: "tired but proud",
          defFr: "Fatigué, mais content de lui."
        }
      ],
      extension: {
        line: "Dès sa première journée, Amine a su s'intégrer à l'équipe malgré la barrière de la langue.",
        question: "Qu'est-ce qu'Amine a réussi le premier jour ?",
        answerHint: {
          darija: "Njeh yndamej m3a équipe wakha lougha s3iba chwiya.",
          english: "He managed to fit into the team despite the language barrier.",
          francais: "Il s'est intégré à l'équipe."
        }
      }
    }
  ]
};

const restaurantSeason: Season = {
  id: "saison-restaurant",
  path: "restaurant",
  titleFr: "Restaurant & cuisine",
  titleDarija: "Restaurant w cuisine",
  titleEn: "Restaurant & kitchen",
  emoji: "🍽️",
  color: "#B45309",
  characters: [
    "Amine",
    "Karim (chef)",
    "Yassine (collègue)",
    "Khaoula"
  ],
  chapters: [
    {
      id: "resto-plonge-premier-service",
      seasonId: "saison-restaurant",
      n: 1,
      titleFr: "Plongeur : premier service",
      titleDarija: "Plongeur : awel service",
      titleEn: "Dishwasher: first service",
      emoji: "🧽",
      scene: {
        darija: "Amine f la plonge : vaisselle, machine, gants. Yassine kay3awno.",
        english: "Amine at the dish pit: dishes, machine, gloves. Yassine helps him.",
        francais: "Amine est à la plonge : vaisselle, machine et gants."
      },
      paragraphs: [
        "Mercredi, Amine commence vraiment à la plonge. Devant lui, il y a une montagne d'assiettes, de verres et de casseroles sales. Avant, au Maroc, il lavait la vaisselle à la main, lentement. Ici, la machine fait le travail en deux minutes.",
        "Yassine lui montre les gants, le produit et les paniers. « Les verres ici, les assiettes là, et attention aux couteaux ! » Amine met ses gants, il trie la vaisselle et il lance la première machine. La vapeur chaude lui fait transpirer.",
        "À midi, les assiettes sales arrivent sans arrêt. Amine court entre la machine et les étagères. Une fois, il a mis un verre fragile avec les casseroles, mais Yassine l'a vu à temps. « Doucement, champion, chaque chose à sa place ! »",
        "À quinze heures, la plonge est propre et Amine enlève ses gants, fier. Karim passe et dit : « Bon travail. Demain, tu feras le service du soir aussi. » Amine sourit : la montagne de vaisselle ne lui fait plus peur."
      ],
      dialogue: [
        {
          speaker: "Yassine",
          formal: "Tu mets les verres ici et les assiettes là, d'accord ?",
          oral: "Les verres ici, les assiettes là, ok ? Faut pas mélanger.",
          darija: "Lkisan hna, tbasel ltem, safi ?",
          english: "You put glasses here and plates there, OK?",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, et je mets les gants avant de commencer ?",
          oral: "Ok, et je mets les gants avant, c'est ça ?",
          darija: "Safi, w kanlbes les gants 9bel ma nbda ?",
          english: "OK, and I put gloves on before starting?",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Yassine",
          formal: "Oui, et attention aux couteaux, c'est dangereux.",
          oral: "Ouais, et fais gaffe aux couteaux hein, c'est dangereux.",
          darija: "Ah, w red balek m3a lmwas, khatirin.",
          english: "Yes, and watch out for knives, it's dangerous.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "J'ai compris, je vais faire attention et aller doucement.",
          oral: "Compris, je vais faire gaffe et y aller doucement.",
          darija: "Fhemt, ghadi nred bali w nemchi b chwiya.",
          english: "Understood, I'll be careful and go slowly.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Un couteau est caché sous les assiettes sales. Que fait Amine ?",
          prompt: {
            darija: "Mous mkhbbi teht tbasel lmoskhin. Ach ydir Amine ?",
            english: "A knife is hidden under dirty plates. What does Amine do?",
            francais: "Un couteau est sous les assiettes. Que fait Amine ?"
          },
          options: [
            {
              text: "Il regarde bien et il prend le couteau doucement, par le manche.",
              outcome: {
                darija: "Ychouf mzyan w yakhod mous b chwiya mn l manche.",
                english: "Looking carefully and taking it by the handle is safe.",
                francais: "Il prend le couteau doucement, par le manche."
              },
              good: true
            },
            {
              text: "Il met la main vite sans regarder.",
              outcome: {
                darija: "Ydkhel yeddo b zerba bla ma ychouf, y9der ytjreh.",
                english: "Putting his hand in fast without looking can cut him.",
                francais: "Sans regarder, il peut se couper."
              }
            },
            {
              text: "Il laisse le couteau et il ne dit rien.",
              outcome: {
                darija: "Ykhelli mous w ma ygoul walo, khatar 3la les autres.",
                english: "Leaving it silently is a danger for others.",
                francais: "C'est dangereux pour les autres."
              }
            }
          ]
        },
        {
          promptFr: "La vaisselle arrive très vite à midi. Que fait Amine ?",
          prompt: {
            darija: "La vaisselle katwssel b zerba f midi. Ach ydir ?",
            english: "Dishes arrive very fast at midday. What does he do?",
            francais: "La vaisselle arrive vite. Que fait Amine ?"
          },
          options: [
            {
              text: "Il trie calmement : verres, assiettes, casseroles, chacun sa place.",
              outcome: {
                darija: "Yferre9 b hodo2 : kol haja f blastha, ahsan tari9a.",
                english: "Sorting calmly, each thing in its place, works best.",
                francais: "Il trie calmement, chaque chose à sa place."
              },
              good: true
            },
            {
              text: "Il met tout ensemble dans la machine.",
              outcome: {
                darija: "Ykhellet kolchi f machine, lkisan ghadi ytkessrou.",
                english: "Mixing everything breaks the glasses.",
                francais: "Les verres vont casser."
              }
            },
            {
              text: "Il arrête et il va boire un café pendant le rush.",
              outcome: {
                darija: "Yhebess w ymchi ychreb café f west rush, équipe ghadi tgheddeb.",
                english: "Stopping for coffee during the rush angers the team.",
                francais: "L'équipe ne sera pas contente."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Yassine",
        npcLine: "Alors, tu sais comment ça marche, la machine ?",
        prompt: {
          darija: "Fesser l Yassine : gants, trier vaisselle, machine, ranger. B tu.",
          english: "Explain to Yassine: gloves, sort dishes, machine, put away. With tu.",
          francais: "Explique : gants, trier, machine, ranger."
        },
        keywordGroups: [
          [
            "gants"
          ],
          [
            "trier",
            "verres",
            "assiettes"
          ],
          [
            "machine"
          ],
          [
            "ranger",
            "etagere",
            "propre"
          ]
        ],
        tenseMarkers: [
          "je mets",
          "je trie"
        ],
        polite: "tu",
        modelFormal: "Oui : je mets les gants, je trie les verres et les assiettes, je lance la machine, et je range la vaisselle propre.",
        modelOral: "Ouais t'inquiète : gants, je trie les verres et les assiettes, je lance la machine et je range, voilà.",
        correction: {
          darija: "Goul les étapes b tartib : gants, trier, machine, ranger.",
          english: "Say the steps in order: gloves, sort, machine, put away.",
          francais: "Dis les étapes dans l'ordre."
        }
      },
      questions: [
        {
          q: "Qu'est-ce qu'il y a devant Amine à la plonge ?",
          options: [
            "Une montagne de vaisselle sale",
            "Un ordinateur",
            "Des clients qui dansent"
          ],
          answer: 0,
          whyDarija: "9oddamou jbel dyal vaisselle moskha.",
          whyEn: "In front of him, a mountain of dirty dishes."
        },
        {
          q: "Comment Amine lavait la vaisselle au Maroc ?",
          options: [
            "À la main, lentement",
            "Avec une grande machine",
            "Il ne lavait jamais"
          ],
          answer: 0,
          whyDarija: "Kan kayghsel b yeddo b chwiya.",
          whyEn: "He washed by hand, slowly."
        },
        {
          q: "À quoi Amine doit faire attention ?",
          options: [
            "Aux couteaux",
            "À la musique",
            "Aux chaises"
          ],
          answer: 0,
          whyDarija: "Khasso yred balo m3a lmwas.",
          whyEn: "He must watch out for knives."
        },
        {
          q: "Que dit Karim à quinze heures ?",
          options: [
            "Bon travail, demain service du soir aussi",
            "Tu es en retard",
            "La plonge est sale"
          ],
          answer: 0,
          whyDarija: "Gal bon travail w ghadda service dyal lil hta howa.",
          whyEn: "He said good work, tomorrow evening service too."
        }
      ],
      keyPhrases: [
        {
          fr: "Je mets les gants avant de commencer.",
          oral: "Je mets les gants avant, ok ?",
          darija: "Kanlbes les gants 9bel ma nbda.",
          english: "I put gloves on before starting."
        },
        {
          fr: "Les verres ici, les assiettes là.",
          oral: "Les verres ici, les assiettes là, faut pas mélanger.",
          darija: "Lkisan hna, tbasel ltem.",
          english: "Glasses here, plates there."
        },
        {
          fr: "Attention aux couteaux !",
          oral: "Fais gaffe aux couteaux !",
          darija: "Red balek m3a lmwas !",
          english: "Watch out for knives!"
        },
        {
          fr: "Je lance la machine.",
          oral: "Je lance la machine, c'est parti.",
          darija: "Kanbda machine.",
          english: "I'm starting the machine."
        },
        {
          fr: "La vaisselle propre est sur l'étagère.",
          oral: "La vaisselle propre, elle est sur l'étagère là.",
          darija: "Vaisselle n9iya 3la étagère.",
          english: "Clean dishes are on the shelf."
        },
        {
          fr: "Je vais faire attention.",
          oral: "Je vais faire gaffe, t'inquiète.",
          darija: "Ghadi nred bali.",
          english: "I'll be careful."
        }
      ],
      vocab: [
        {
          fr: "la plonge",
          darija: "la plonge / blasa dyal ghsil lma3en",
          english: "the dish pit",
          defFr: "L'endroit du restaurant où on lave la vaisselle.",
          pos: "nom"
        },
        {
          fr: "un plongeur",
          darija: "plongeur / li kayghsel lma3en",
          english: "a dishwasher (worker)",
          defFr: "La personne qui lave la vaisselle au restaurant.",
          pos: "nom"
        },
        {
          fr: "la vaisselle",
          darija: "lma3en",
          english: "the dishes",
          defFr: "Assiettes, verres, couverts et casseroles.",
          pos: "nom"
        },
        {
          fr: "les gants",
          darija: "les gants / 9offazat",
          english: "gloves",
          defFr: "On les met sur les mains pour protéger.",
          pos: "nom"
        },
        {
          fr: "trier",
          darija: "yferre9",
          english: "to sort",
          defFr: "Mettre chaque chose avec les choses pareilles.",
          pos: "verbe"
        },
        {
          fr: "une casserole",
          darija: "casserole / tenjra sgira",
          english: "a saucepan",
          defFr: "Pour cuire la soupe ou les pâtes.",
          pos: "nom"
        },
        {
          fr: "un couteau",
          darija: "mous",
          english: "a knife",
          defFr: "Pour couper, attention c'est dangereux.",
          pos: "nom"
        },
        {
          fr: "la vapeur",
          darija: "lbokhar",
          english: "steam",
          defFr: "L'air chaud et blanc qui sort de l'eau chaude.",
          pos: "nom"
        },
        {
          fr: "transpirer",
          darija: "y3re9",
          english: "to sweat",
          defFr: "Avoir de l'eau sur la peau quand il fait chaud.",
          pos: "verbe"
        },
        {
          fr: "une étagère",
          darija: "étagère / ref",
          english: "a shelf",
          defFr: "Pour ranger les assiettes propres.",
          pos: "nom"
        }
      ],
      grammar: {
        title: "Ici / là : dire où mettre les choses",
        note: {
          darija: "Les verres ici, les assiettes là. Sta3mel ici w là bach twerri blasa.",
          english: "Les verres ici, les assiettes là. Use ici and là to show places.",
          francais: "Les verres ici, les assiettes là."
        },
        linkView: "grammar"
      },
      tenses: [
        {
          form: "commence",
          tense: "present",
          infinitive: "commencer",
          person: "il"
        },
        {
          form: "lavait",
          tense: "imparfait",
          infinitive: "laver",
          person: "il"
        },
        {
          form: "montre",
          tense: "present",
          infinitive: "montrer",
          person: "il"
        },
        {
          form: "a mis",
          tense: "passeCompose",
          infinitive: "mettre",
          person: "il"
        },
        {
          form: "a vu",
          tense: "passeCompose",
          infinitive: "voir",
          person: "il"
        },
        {
          form: "enlève",
          tense: "present",
          infinitive: "enlever",
          person: "il"
        },
        {
          form: "feras",
          tense: "futurSimple",
          infinitive: "faire",
          person: "tu"
        },
        {
          form: "je mets",
          tense: "present",
          infinitive: "mettre",
          person: "je"
        },
        {
          form: "arrivent",
          tense: "present",
          infinitive: "arriver",
          person: "elles"
        }
      ],
      expressions: [
        {
          text: "chaque chose à sa place",
          darija: "kol haja f blastha",
          english: "everything in its place",
          defFr: "Chaque objet au bon endroit."
        },
        {
          text: "sans arrêt",
          darija: "bla ma yhebess",
          english: "non-stop",
          defFr: "Tout le temps, sans pause."
        },
        {
          text: "à temps",
          darija: "f lwa9t",
          english: "in time",
          defFr: "Avant le problème."
        }
      ],
      extension: {
        line: "Malgré la cadence soutenue du service, Amine a tenu son poste sans se plaindre.",
        question: "Comment Amine a travaillé pendant le service ?",
        answerHint: {
          darija: "Khdem b zerba w bla ma ytchekka.",
          english: "He worked fast without complaining.",
          francais: "Il a travaillé vite, sans se plaindre."
        }
      }
    },
    {
      id: "resto-instructions-chef",
      seasonId: "saison-restaurant",
      n: 2,
      titleFr: "Les instructions du chef",
      titleDarija: "Les instructions dyal chef",
      titleEn: "The chef's instructions",
      emoji: "👨‍🍳",
      scene: {
        darija: "Chef Karim kay3ti les ordres b zerba f cuisine : dépêche-toi, derrière, attention chaud !",
        english: "Chef Karim gives fast orders in the kitchen: hurry, behind, careful hot!",
        francais: "Le chef Karim donne des ordres vite dans la cuisine."
      },
      paragraphs: [
        "Jeudi, le service du midi est très chargé. Karim crie les commandes et tout le monde court dans la cuisine. Avant, Amine pensait que la cuisine était un endroit calme. Maintenant, il comprend : c'est comme un match de football, mais avec des casseroles.",
        "« Amine, dépêche-toi, les assiettes ! » crie Karim. Amine apporte les assiettes propres en courant, mais doucement pour ne rien casser. « Oui chef ! » répond-il fort, pour que Karim sache qu'il a compris l'ordre.",
        "Soudain, Yassine passe derrière lui avec une casserole brûlante : « Derrière ! Attention, c'est chaud ! » Amine se colle contre le mur et il laisse passer son collègue. Son cœur bat vite, mais il a évité l'accident de justesse.",
        "À la fin du service, Karim tape sur l'épaule d'Amine : « Tu as bien écouté aujourd'hui. Demain, tu seras encore plus rapide. » Amine rit : ses oreilles ont travaillé autant que ses mains. Il notera les mots du chef dans son cahier ce soir."
      ],
      dialogue: [
        {
          speaker: "Karim",
          formal: "Amine, dépêche-toi, j'ai besoin des assiettes tout de suite !",
          oral: "Amine, dépêche-toi, les assiettes, vite vite !",
          darija: "Amine, zerba, khassni tbasel daba !",
          english: "Amine, hurry, I need the plates right now!",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui chef, j'arrive tout de suite avec les assiettes propres !",
          oral: "Oui chef, j'arrive, j'arrive avec les assiettes !",
          darija: "Ah chef, ana jay daba b tbasel n9iyin !",
          english: "Yes chef, coming right away with the clean plates!",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Yassine",
          formal: "Attention, derrière toi, c'est chaud !",
          oral: "Derrière ! Attention c'est chaud, bouge pas !",
          darija: "Red balek, wraak, skhoun !",
          english: "Careful, behind you, it's hot!",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, je me mets contre le mur, passe devant !",
          oral: "Ok ok, je me colle au mur, passe passe !",
          darija: "Safi, ghadi nles9 f lhit, douz !",
          english: "OK, I'll stick to the wall, go through!",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Karim crie « Dépêche-toi ! » Que répond Amine ?",
          prompt: {
            darija: "Karim kayghawwet zerba. Ach yjawb Amine ?",
            english: "Karim shouts hurry up. What does Amine answer?",
            francais: "Karim crie de se dépêcher. Que répond Amine ?"
          },
          options: [
            {
              text: "« Oui chef ! » et il apporte les assiettes vite mais prudemment.",
              outcome: {
                darija: "Oui chef + zerba b hder : jawab dyal professionnel.",
                english: "Oui chef plus fast but careful: the pro answer.",
                francais: "Oui chef, vite mais prudemment."
              },
              good: true
            },
            {
              text: "« Attends, je finis mon café. »",
              outcome: {
                darija: "Ygoul tsennna nkammel café, chef ghadi ygheddeb.",
                english: "Telling the chef to wait for coffee angers him.",
                francais: "Le chef va se fâcher."
              }
            },
            {
              text: "Il court très vite avec dix assiettes et il tombe.",
              outcome: {
                darija: "Yijri b 3echra tbasel w ytih, kolchi ghadi ytkesser.",
                english: "Running with ten plates and falling breaks everything.",
                francais: "Tout va casser."
              }
            }
          ]
        },
        {
          promptFr: "Yassine crie « Derrière ! C'est chaud ! » Que fait Amine ?",
          prompt: {
            darija: "Yassine kayghawwet wraak skhoun. Ach ydir Amine ?",
            english: "Yassine shouts behind, hot. What does Amine do?",
            francais: "Yassine crie derrière, c'est chaud. Que fait Amine ?"
          },
          options: [
            {
              text: "Il se colle contre le mur et il laisse passer.",
              outcome: {
                darija: "Yles9 f lhit w ykhelli Yassine ydouz b aman.",
                english: "Sticking to the wall lets Yassine pass safely.",
                francais: "Il laisse passer en sécurité."
              },
              good: true
            },
            {
              text: "Il se retourne vite vers la casserole chaude.",
              outcome: {
                darija: "Ydour b zerba jiht casserole skhouna, khatar dyal hri9.",
                english: "Turning fast towards the hot pan risks burns.",
                francais: "Risque de brûlure."
              }
            },
            {
              text: "Il ne bouge pas et il continue son travail au milieu.",
              outcome: {
                darija: "Ma ytherrekch w yb9a f west tri9, ghadi ykoun accident.",
                english: "Not moving in the way causes an accident.",
                francais: "Il bloque le passage."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Karim",
        npcLine: "Amine, les verres propres, vite ! Et attention, le sol est mouillé !",
        prompt: {
          darija: "Jawb chef : oui chef, j arrive, w ghadi nred bali. B zerba w adab.",
          english: "Answer the chef: oui chef, coming, and I'll be careful. Fast and polite.",
          francais: "Réponds : oui chef, j'arrive, je fais attention."
        },
        keywordGroups: [
          [
            "oui chef"
          ],
          [
            "j'arrive",
            "tout de suite"
          ],
          [
            "verres"
          ],
          [
            "attention",
            "mouille",
            "doucement"
          ]
        ],
        tenseMarkers: [
          "j'arrive",
          "oui chef"
        ],
        polite: "tu",
        modelFormal: "Oui chef, j'arrive tout de suite avec les verres propres. Je fais attention au sol mouillé.",
        modelOral: "Oui chef, j'arrive j'arrive, je fais gaffe au sol mouillé hein.",
        correction: {
          darija: "F cuisine, jawab dayman : oui chef + ach ghadi tdir. Zerba w wadouh.",
          english: "In the kitchen always answer: oui chef plus what you'll do. Fast and clear.",
          francais: "Dans la cuisine : oui chef et ce que tu fais."
        }
      },
      questions: [
        {
          q: "Comment est la cuisine pendant le service ?",
          options: [
            "Calme comme une bibliothèque",
            "Rapide, comme un match de football",
            "Vide"
          ],
          answer: 1,
          whyDarija: "Cuisine bhal match football walakin b casseroles.",
          whyEn: "The kitchen is like a football match with saucepans."
        },
        {
          q: "Que répond Amine quand Karim donne un ordre ?",
          options: [
            "Oui chef !",
            "Non, pas aujourd'hui",
            "Il ne répond rien"
          ],
          answer: 0,
          whyDarija: "Kayjawb oui chef bach Karim y3ref belli fhem.",
          whyEn: "He answers oui chef so Karim knows he understood."
        },
        {
          q: "Pourquoi Yassine crie « Derrière ! » ?",
          options: [
            "Il passe avec une casserole brûlante",
            "Il veut danser",
            "Il a perdu son téléphone"
          ],
          answer: 0,
          whyDarija: "Kaydouz b casserole skhouna bezzaf.",
          whyEn: "He passes with a burning-hot saucepan."
        },
        {
          q: "Qu'est-ce qu'Amine fera ce soir ?",
          options: [
            "Il notera les mots du chef dans son cahier",
            "Il quittera le travail",
            "Il dormira dans la cuisine"
          ],
          answer: 0,
          whyDarija: "Ghadi ykteb kalimat chef f cahier dyalo.",
          whyEn: "He'll note the chef's words in his notebook."
        }
      ],
      keyPhrases: [
        {
          fr: "Oui chef !",
          oral: "Oui chef, j'arrive !",
          darija: "Ah chef !",
          english: "Yes chef!"
        },
        {
          fr: "Dépêche-toi, c'est urgent !",
          oral: "Dépêche-toi, vite vite !",
          darija: "Zerba, hadi urgente !",
          english: "Hurry up, it's urgent!"
        },
        {
          fr: "Attention, c'est chaud !",
          oral: "Attention c'est chaud, bouge pas !",
          darija: "Red balek, skhoun !",
          english: "Careful, it's hot!"
        },
        {
          fr: "Derrière ! Je passe avec une casserole.",
          oral: "Derrière, je passe !",
          darija: "Wraak, ana dayez b casserole !",
          english: "Behind! Coming through with a pan."
        },
        {
          fr: "J'arrive tout de suite.",
          oral: "J'arrive, j'arrive !",
          darija: "Ana jay daba.",
          english: "I'm coming right away."
        },
        {
          fr: "J'ai compris, chef.",
          oral: "Compris chef !",
          darija: "Fhemt chef.",
          english: "Understood, chef."
        }
      ],
      vocab: [
        {
          fr: "dépêche-toi",
          darija: "zerba / khaffef",
          english: "hurry up",
          defFr: "Va plus vite, c'est urgent.",
          pos: "expression"
        },
        {
          fr: "une commande",
          darija: "commande dyal client",
          english: "an order",
          defFr: "Ce que le client veut manger.",
          pos: "nom"
        },
        {
          fr: "brûlant",
          darija: "skhoun bezzaf, kayhreg",
          english: "burning hot",
          defFr: "Très très chaud, dangereux.",
          pos: "adjectif"
        },
        {
          fr: "derrière",
          darija: "wra / l lour",
          english: "behind",
          defFr: "Dans ton dos, tu ne vois pas.",
          pos: "adverbe"
        },
        {
          fr: "un ordre",
          darija: "amr",
          english: "an order / instruction",
          defFr: "Ce que le chef dit de faire.",
          pos: "nom"
        },
        {
          fr: "éviter",
          darija: "ytjenneb",
          english: "to avoid",
          defFr: "Ne pas avoir le problème ou l'accident.",
          pos: "verbe"
        },
        {
          fr: "de justesse",
          darija: "b chwiya bzaf, 9rib",
          english: "just barely",
          defFr: "Presque un problème, mais ça va.",
          pos: "expression"
        },
        {
          fr: "une épaule",
          darija: "ktef",
          english: "a shoulder",
          defFr: "Entre le cou et le bras.",
          pos: "nom"
        },
        {
          fr: "chargé",
          darija: "m3emmer / chargé",
          english: "busy / loaded",
          defFr: "Avec beaucoup de travail ou de clients.",
          pos: "adjectif"
        },
        {
          fr: "le sol mouillé",
          darija: "lard mfazzga",
          english: "the wet floor",
          defFr: "Le sol avec de l'eau, attention on glisse.",
          pos: "nom"
        }
      ],
      grammar: {
        title: "Impératif en cuisine : dépêche-toi, attention !",
        note: {
          darija: "Ordres 9sar f cuisine : dépêche-toi, attention, derrière. Jawb : oui chef.",
          english: "Short kitchen orders: dépêche-toi, attention, derrière. Answer: oui chef.",
          francais: "Des ordres courts : dépêche-toi, attention !"
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "crie",
          tense: "present",
          infinitive: "crier",
          person: "il"
        },
        {
          form: "pensait",
          tense: "imparfait",
          infinitive: "penser",
          person: "il"
        },
        {
          form: "était",
          tense: "imparfait",
          infinitive: "être",
          person: "elle"
        },
        {
          form: "apporte",
          tense: "present",
          infinitive: "apporter",
          person: "il"
        },
        {
          form: "a compris",
          tense: "passeCompose",
          infinitive: "comprendre",
          person: "il"
        },
        {
          form: "passe",
          tense: "present",
          infinitive: "passer",
          person: "il"
        },
        {
          form: "a évité",
          tense: "passeCompose",
          infinitive: "éviter",
          person: "il"
        },
        {
          form: "seras",
          tense: "futurSimple",
          infinitive: "être",
          person: "tu"
        },
        {
          form: "notera",
          tense: "futurSimple",
          infinitive: "noter",
          person: "il"
        }
      ],
      expressions: [
        {
          text: "tout de suite",
          darija: "daba daba",
          english: "right away",
          defFr: "Maintenant, sans attendre."
        },
        {
          text: "de justesse",
          darija: "9rib bezzaf",
          english: "just barely",
          defFr: "Presque un accident."
        },
        {
          text: "contre le mur",
          darija: "mles9 f lhit",
          english: "against the wall",
          defFr: "Collé au mur pour laisser passer."
        }
      ],
      extension: {
        line: "Au cœur du coup de feu, chaque seconde compte et la communication doit être limpide.",
        question: "Pourquoi la communication est importante pendant le rush ?",
        answerHint: {
          darija: "Hit kol tanya mohima w khass kolchi yfhem b zerba.",
          english: "Because every second counts and everyone must understand fast.",
          francais: "Chaque seconde compte, il faut être clair."
        }
      }
    },
    {
      id: "resto-aider-cuisine",
      seasonId: "saison-restaurant",
      n: 3,
      titleFr: "Aider en cuisine",
      titleDarija: "N3awen f cuisine",
      titleEn: "Helping in the kitchen",
      emoji: "🥕",
      scene: {
        darija: "Karim kaytleb mn Amine y3awen f cuisine : yghsel lkhodra w ywejed.",
        english: "Karim asks Amine to help in the kitchen: wash vegetables and prepare.",
        francais: "Karim demande à Amine d'aider en cuisine."
      },
      paragraphs: [
        "Vendredi matin, Karim appelle Amine hors de la plonge. « Aujourd'hui, tu aides en cuisine. Tu laves les légumes et tu prépares les salades. » Amine est surpris et content : avant, il regardait la cuisine de loin, comme un spectateur.",
        "Il lave les tomates, les carottes et la salade verte dans un grand bac d'eau froide. Yassine lui montre comment éplucher les carottes sans se couper. « Doucement, les doigts loin du couteau, comme ça. » Amine essaie, lentement mais sûrement.",
        "Ensuite, Karim lui fait goûter la soupe du jour. « Alors, il manque quelque chose ? » Amine goûte, il réfléchit : « Un peu de sel, chef ? » Karim rit et il a ajouté le sel. « Bon palais, Amine ! Tu apprendras vite la cuisine française. »",
        "Le soir, Amine rentre avec une petite boîte de soupe offerte par Karim. Il la mangera avec Khaoula et il lui racontera sa journée. Demain, il préparera les salades tout seul, comme un vrai commis de cuisine."
      ],
      dialogue: [
        {
          speaker: "Karim",
          formal: "Aujourd'hui, tu aides en cuisine, tu laves les légumes.",
          oral: "Aujourd'hui tu sors de la plonge hein, tu aides en cuisine, tu laves les légumes.",
          darija: "Lyom ghadi t3awen f cuisine, ghadi tghsel lkhodra.",
          english: "Today you help in the kitchen, you wash the vegetables.",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Amine",
          formal: "Avec plaisir chef, je commence par les tomates ?",
          oral: "Avec plaisir chef, je commence par les tomates, c'est ça ?",
          darija: "B kol farah chef, nbda b maticha ?",
          english: "With pleasure chef, shall I start with the tomatoes?",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Yassine",
          formal: "Épluche les carottes doucement, les doigts loin du couteau.",
          oral: "Épluche doucement hein, les doigts loin du couteau, fais gaffe.",
          darija: "9echcher khizzou b chwiya, sba3ek b3ad 3la mous.",
          english: "Peel the carrots slowly, fingers away from the knife.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "D'accord, je vais doucement, je ne veux pas me couper.",
          oral: "Ok je vais doucement, j'ai pas envie de me couper moi.",
          darija: "Safi, ghadi nemchi b chwiya, ma bghit ntjreh.",
          english: "OK, I'll go slowly, I don't want to cut myself.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Karim fait goûter la soupe et demande son avis. Que dit Amine ?",
          prompt: {
            darija: "Karim kaydewwe9o chorba w kaytleb rayo. Ach ygoul ?",
            english: "Karim lets him taste the soup and asks his opinion. What does he say?",
            francais: "Karim demande son avis sur la soupe. Que dit Amine ?"
          },
          options: [
            {
              text: "Il goûte et il dit honnêtement : « Un peu de sel, chef ? »",
              outcome: {
                darija: "Ydewwe9 w ygoul b saraha : chwiya melha chef ? Jawab zwin.",
                english: "Tasting and honestly suggesting salt is a good answer.",
                francais: "Il goûte et répond honnêtement."
              },
              good: true
            },
            {
              text: "Il dit « c'est parfait » sans goûter.",
              outcome: {
                darija: "Ygoul parfait bla ma ydewwe9, chef ghadi y3ref belli kaykdeb.",
                english: "Saying perfect without tasting: the chef will know.",
                francais: "Sans goûter, ce n'est pas honnête."
              }
            },
            {
              text: "Il met beaucoup de sel sans demander.",
              outcome: {
                darija: "Ydir melha bezzaf bla ma ysouwel, chorba ghadi tkhsser.",
                english: "Adding lots of salt without asking ruins the soup.",
                francais: "Trop de sel sans demander gâche la soupe."
              }
            }
          ]
        },
        {
          promptFr: "Amine épluche des carottes pour la première fois. Comment faire ?",
          prompt: {
            darija: "Amine kay9echcher khizzou awel merra. Kifach ydir ?",
            english: "Amine peels carrots for the first time. How?",
            francais: "Il épluche pour la première fois. Comment faire ?"
          },
          options: [
            {
              text: "Lentement, les doigts loin du couteau, comme Yassine montre.",
              outcome: {
                darija: "B chwiya w sba3 b3ad 3la mous, bhal ma werrah Yassine.",
                english: "Slowly, fingers away, as Yassine showed.",
                francais: "Lentement et en sécurité."
              },
              good: true
            },
            {
              text: "Très vite pour impressionner le chef.",
              outcome: {
                darija: "B zerba bach y3jeb chef, risque ytjreh.",
                english: "Very fast to impress risks a cut.",
                francais: "Vite, il risque de se couper."
              }
            },
            {
              text: "Il refuse, ce n'est pas son travail de plongeur.",
              outcome: {
                darija: "Yrefed hit machi khedmto, ghadi ykhsser forsa yet3ellem.",
                english: "Refusing loses a chance to learn.",
                francais: "Il perd une chance d'apprendre."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Karim",
        npcLine: "Amine, prépare les salades pour ce midi, d'accord ?",
        prompt: {
          darija: "Jawb chef w goul ach ghadi tdir : yghsel, y9ette3, ywejed les assiettes.",
          english: "Answer the chef and say what you'll do: wash, cut, prepare plates.",
          francais: "Réponds et dis : laver, couper, préparer les assiettes."
        },
        keywordGroups: [
          [
            "oui chef"
          ],
          [
            "laver",
            "salade",
            "legumes"
          ],
          [
            "couper",
            "tomates"
          ],
          [
            "assiettes",
            "preparer",
            "pretes"
          ]
        ],
        tenseMarkers: [
          "oui chef",
          "je vais"
        ],
        polite: "tu",
        modelFormal: "Oui chef, je vais laver la salade et les tomates, couper les légumes et préparer les assiettes pour midi.",
        modelOral: "Oui chef, je lave la salade, je coupe les tomates et je prépare les assiettes, ça marche.",
        correction: {
          darija: "Goul oui chef + les étapes dyal lkhedma b tartib.",
          english: "Say oui chef plus the work steps in order.",
          francais: "Oui chef, puis les étapes dans l'ordre."
        }
      },
      questions: [
        {
          q: "Qu'est-ce que Karim demande à Amine vendredi ?",
          options: [
            "Aider en cuisine et laver les légumes",
            "Faire le service en salle",
            "Fermer le restaurant"
          ],
          answer: 0,
          whyDarija: "Tleb mno y3awen f cuisine w yghsel lkhodra.",
          whyEn: "He asked him to help in the kitchen and wash vegetables."
        },
        {
          q: "Qu'est-ce qu'Amine lave ?",
          options: [
            "Des tomates, des carottes et de la salade",
            "Des voitures",
            "Des vêtements"
          ],
          answer: 0,
          whyDarija: "Ghsel maticha, khizzou w salade khadra.",
          whyEn: "He washed tomatoes, carrots and green salad."
        },
        {
          q: "Qu'est-ce qui manquait dans la soupe ?",
          options: [
            "Un peu de sel",
            "Du chocolat",
            "De l'eau de mer"
          ],
          answer: 0,
          whyDarija: "Chorba na9saha chwiya melha.",
          whyEn: "The soup needed a little salt."
        },
        {
          q: "Que fera Amine demain ?",
          options: [
            "Il préparera les salades tout seul",
            "Il restera à la maison",
            "Il changera de restaurant"
          ],
          answer: 0,
          whyDarija: "Ghadda ghadi ywejed les salades b rasso.",
          whyEn: "Tomorrow he'll prepare salads on his own."
        }
      ],
      keyPhrases: [
        {
          fr: "Je peux aider en cuisine ?",
          oral: "Je peux aider en cuisine, chef ?",
          darija: "N9der n3awen f cuisine ?",
          english: "Can I help in the kitchen?"
        },
        {
          fr: "Je lave les légumes.",
          oral: "Je lave les légumes là.",
          darija: "Kanghsel lkhodra.",
          english: "I'm washing the vegetables."
        },
        {
          fr: "Je commence par les tomates ?",
          oral: "Je commence par les tomates, c'est ça ?",
          darija: "Nbda b maticha ?",
          english: "Shall I start with the tomatoes?"
        },
        {
          fr: "Il manque un peu de sel.",
          oral: "Il manque un peu de sel, non ?",
          darija: "Na9es chwiya melha.",
          english: "It needs a little salt."
        },
        {
          fr: "Je goûte la soupe du jour.",
          oral: "Je goûte la soupe là.",
          darija: "Kandewwe9 chorba dyal lyom.",
          english: "I'm tasting today's soup."
        },
        {
          fr: "Doucement, les doigts loin du couteau.",
          oral: "Doucement hein, les doigts loin du couteau.",
          darija: "B chwiya, sba3ek b3ad 3la mous.",
          english: "Slowly, fingers away from the knife."
        }
      ],
      vocab: [
        {
          fr: "les légumes",
          darija: "lkhodra",
          english: "vegetables",
          defFr: "Tomates, carottes, salade : bons pour la santé.",
          pos: "nom"
        },
        {
          fr: "éplucher",
          darija: "y9echcher",
          english: "to peel",
          defFr: "Enlever la peau des carottes ou des pommes de terre.",
          pos: "verbe"
        },
        {
          fr: "une carotte",
          darija: "khizzouya",
          english: "a carrot",
          defFr: "Un légume orange et long.",
          pos: "nom"
        },
        {
          fr: "goûter",
          darija: "ydewwe9",
          english: "to taste",
          defFr: "Mettre un peu dans la bouche pour savoir si c'est bon.",
          pos: "verbe"
        },
        {
          fr: "le sel",
          darija: "lmelha",
          english: "salt",
          defFr: "On en met un peu dans la soupe.",
          pos: "nom"
        },
        {
          fr: "la soupe du jour",
          darija: "chorba dyal lyom",
          english: "soup of the day",
          defFr: "La soupe spéciale d'aujourd'hui au restaurant.",
          pos: "nom"
        },
        {
          fr: "un commis de cuisine",
          darija: "commis / mossa3id dyal chef",
          english: "a kitchen assistant",
          defFr: "La personne qui aide le chef en cuisine.",
          pos: "nom"
        },
        {
          fr: "un bac d'eau froide",
          darija: "bac dyal ma bared",
          english: "a tub of cold water",
          defFr: "Un grand récipient avec de l'eau froide.",
          pos: "nom"
        },
        {
          fr: "sûrement",
          darija: "b ti9a / b hder",
          english: "surely / safely",
          defFr: "Avec prudence, sans danger.",
          pos: "adverbe"
        },
        {
          fr: "offert",
          darija: "gratuit mn chef",
          english: "offered / free gift",
          defFr: "Donné sans payer, comme un cadeau.",
          pos: "adjectif"
        }
      ],
      grammar: {
        title: "Tu + verbe : les tâches en cuisine",
        note: {
          darija: "Tu laves, tu prépares, tu goûtes. Chef kay3ti les tâches b tu + présent.",
          english: "Tu laves, tu prépares, tu goûtes. The chef gives tasks with tu + present.",
          francais: "Tu laves, tu prépares, tu goûtes."
        },
        linkView: "verbs"
      },
      tenses: [
        {
          form: "appelle",
          tense: "present",
          infinitive: "appeler",
          person: "il"
        },
        {
          form: "regardait",
          tense: "imparfait",
          infinitive: "regarder",
          person: "il"
        },
        {
          form: "lave",
          tense: "present",
          infinitive: "laver",
          person: "il"
        },
        {
          form: "montre",
          tense: "present",
          infinitive: "montrer",
          person: "il"
        },
        {
          form: "a ajouté",
          tense: "passeCompose",
          infinitive: "ajouter",
          person: "il"
        },
        {
          form: "apprendras",
          tense: "futurSimple",
          infinitive: "apprendre",
          person: "tu"
        },
        {
          form: "mangera",
          tense: "futurSimple",
          infinitive: "manger",
          person: "il"
        },
        {
          form: "préparera",
          tense: "futurSimple",
          infinitive: "préparer",
          person: "il"
        },
        {
          form: "je commence",
          tense: "present",
          infinitive: "commencer",
          person: "je"
        }
      ],
      expressions: [
        {
          text: "avec plaisir",
          darija: "b kol farah",
          english: "with pleasure",
          defFr: "Content de le faire."
        },
        {
          text: "lentement mais sûrement",
          darija: "b chwiya walakin b ti9a",
          english: "slowly but surely",
          defFr: "Pas vite, mais bien."
        },
        {
          text: "tout seul",
          darija: "b rasso",
          english: "all alone / by himself",
          defFr: "Sans aide."
        }
      ],
      extension: {
        line: "À force de persévérance, le jeune commis a fini par gagner la confiance du chef.",
        question: "Comment Amine a gagné la confiance du chef ?",
        answerHint: {
          darija: "B ssber w lkhedma mzyana, chef wlla kayti9 fih.",
          english: "With patience and good work, the chef trusts him.",
          francais: "Avec du travail sérieux, le chef lui fait confiance."
        }
      }
    },
    {
      id: "resto-rush-samedi",
      seasonId: "saison-restaurant",
      n: 4,
      titleFr: "Le rush du samedi",
      titleDarija: "Rush dyal sebt",
      titleEn: "The Saturday rush",
      emoji: "🔥",
      scene: {
        darija: "Sebt f lil, restaurant 3amer bezzaf. Amine, Yassine w Karim kaykhdmou b équipe.",
        english: "Saturday night, restaurant packed. Amine, Yassine and Karim work as a team.",
        francais: "Samedi soir, le restaurant est plein. Toute l'équipe travaille vite."
      },
      paragraphs: [
        "Samedi soir, le restaurant est complet : toutes les tables sont prises et une file de clients attend dehors. Avant, Amine détestait le stress. Ce soir, il respire, il met ses gants et il se dit : « On va y arriver, en équipe. »",
        "Le rush commence : les assiettes sales arrivent comme une rivière, Karim crie les commandes et Yassine court entre la cuisine et la salle. Amine lave, trie et range sans s'arrêter. Il n'y a plus d'assiettes propres pendant deux minutes, panique !",
        "Yassine arrive avec un panier de verres et il rit : « Allez champion, on tient le coup ! » Amine rit aussi, même avec la sueur sur le front. Khaoula, venue dîner avec une amie, lui fait un petit signe de la main depuis sa table.",
        "À vingt-trois heures, le calme revient enfin. Karim offre un thé à toute l'équipe et il dit : « Beau service, tout le monde. Demain, tu te reposeras, Amine ! » Amine rentre fatigué mais heureux : il a survécu au rush du samedi."
      ],
      dialogue: [
        {
          speaker: "Karim",
          formal: "Amine, il me faut des assiettes propres, c'est le rush !",
          oral: "Amine, les assiettes propres, vite, c'est le rush là !",
          darija: "Amine, khassni tbasel n9iyin, hada rush !",
          english: "Amine, I need clean plates, it's the rush!",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui chef, dans deux minutes, la machine finit !",
          oral: "Oui chef, deux minutes, la machine finit là !",
          darija: "Ah chef, jouj d9aye9, machine ghadi tsali !",
          english: "Yes chef, in two minutes, the machine is finishing!",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Yassine",
          formal: "Allez champion, on tient le coup, encore une heure !",
          oral: "Allez champion, on tient le coup hein, encore une heure !",
          darija: "Yallah champion, ghadi nsebrou, mazal sa3a !",
          english: "Come on champion, we hold on, one more hour!",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "On va y arriver, mais je suis en sueur de la tête aux pieds !",
          oral: "On va y arriver mais chuis en sueur de partout là !",
          darija: "Ghadi nweslou, walakin ana 3er9an mn rassi l rejliya !",
          english: "We'll make it, but I'm sweating from head to toe!",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Il n'y a plus d'assiettes propres pendant le rush. Que fait Amine ?",
          prompt: {
            darija: "Ma b9awch tbasel n9iyin f west rush. Ach ydir ?",
            english: "No clean plates during the rush. What does Amine do?",
            francais: "Plus d'assiettes propres pendant le rush. Que fait Amine ?"
          },
          options: [
            {
              text: "Il dit au chef combien de temps il faut : « Deux minutes, chef ! »",
              outcome: {
                darija: "Ygoul l chef lwa9t li khasso : jouj d9aye9 chef. Wadha w mofida.",
                english: "Telling the chef the time needed is clear and useful.",
                francais: "Il annonce le temps au chef."
              },
              good: true
            },
            {
              text: "Il se cache pour ne pas entendre le chef.",
              outcome: {
                darija: "Ytkhebba bach ma ysme3ch chef, équipe ghadi tb9a bla tbasel.",
                english: "Hiding leaves the team without plates.",
                francais: "L'équipe reste sans assiettes."
              }
            },
            {
              text: "Il donne des assiettes sales aux clients.",
              outcome: {
                darija: "Y3ti tbasel moskhin l clients, karita.",
                english: "Giving dirty plates to customers is a disaster.",
                francais: "Des assiettes sales aux clients : catastrophe."
              }
            }
          ]
        },
        {
          promptFr: "Amine est très fatigué pendant le service. Que fait-il ?",
          prompt: {
            darija: "Amine 3ayyan bezzaf f service. Ach ydir ?",
            english: "Amine is very tired during service. What does he do?",
            francais: "Il est très fatigué. Que fait-il ?"
          },
          options: [
            {
              text: "Il boit de l'eau, il respire et il continue avec l'équipe.",
              outcome: {
                darija: "Ychreb lma, ytneffes w ykemmel m3a équipe.",
                english: "Drinking water, breathing and continuing with the team.",
                francais: "Il boit, respire et continue."
              },
              good: true
            },
            {
              text: "Il part chez lui sans prévenir personne.",
              outcome: {
                darija: "Ymchi l dar bla ma ygoul l hadd, équipe ghadi t3ani.",
                english: "Leaving without telling anyone hurts the team.",
                francais: "L'équipe souffre sans lui."
              }
            },
            {
              text: "Il s'assoit au milieu de la cuisine.",
              outcome: {
                darija: "Ygles f west cuisine, ghadi yblocki kolchi.",
                english: "Sitting in the middle blocks everyone.",
                francais: "Il bloque tout le monde."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Yassine",
        npcLine: "Ça va Amine ? Tu tiens le coup ?",
        prompt: {
          darija: "Jawb Yassine : 3ayyan walakin ghadi nkemmel, w tleb lma wla aide.",
          english: "Answer Yassine: tired but continuing, and ask for water or help.",
          francais: "Réponds : fatigué mais je continue, demande de l'eau ou de l'aide."
        },
        keywordGroups: [
          [
            "fatigue",
            "sueur",
            "chaud"
          ],
          [
            "continue",
            "tiens",
            "y arriver"
          ],
          [
            "eau",
            "aide",
            "panier"
          ],
          [
            "merci",
            "equipe",
            "ensemble"
          ]
        ],
        tenseMarkers: [
          "je suis",
          "je continue"
        ],
        polite: "tu",
        modelFormal: "Je suis fatigué et en sueur, mais je continue. Tu peux m'apporter de l'eau et un panier de verres ? Merci, on est une équipe.",
        modelOral: "Chuis fatigué, en sueur de partout, mais je continue hein. Tu peux me ramener de l'eau et un panier ? Merci champion.",
        correction: {
          darija: "Goul kifach kat7ess + ach khassek. Tleb l aide machi 3ib.",
          english: "Say how you feel plus what you need. Asking for help is fine.",
          francais: "Dis ton état et ce qu'il te faut."
        }
      },
      questions: [
        {
          q: "Comment est le restaurant samedi soir ?",
          options: [
            "Vide",
            "Complet, avec une file de clients dehors",
            "Fermé"
          ],
          answer: 1,
          whyDarija: "Restaurant 3amer w kayn saf dyal clients barra.",
          whyEn: "The restaurant is full with a queue outside."
        },
        {
          q: "Quel problème arrive pendant le rush ?",
          options: [
            "Plus d'assiettes propres pendant deux minutes",
            "Plus de clients",
            "La lumière s'éteint"
          ],
          answer: 0,
          whyDarija: "Ma b9awch tbasel n9iyin jouj d9aye9.",
          whyEn: "No clean plates for two minutes."
        },
        {
          q: "Qui fait un signe à Amine depuis une table ?",
          options: [
            "Nadia",
            "Khaoula, venue dîner avec une amie",
            "Sa mère"
          ],
          answer: 1,
          whyDarija: "Khaoula jat t3echcha m3a sahbtha w darat lih signe.",
          whyEn: "Khaoula came to dinner with a friend and waved."
        },
        {
          q: "Que dit Karim à la fin du service ?",
          options: [
            "Beau service, demain repos pour Amine",
            "Tu travailles demain aussi",
            "Le restaurant ferme"
          ],
          answer: 0,
          whyDarija: "Gal beau service w ghadda repos l Amine.",
          whyEn: "He said great service, tomorrow rest for Amine."
        }
      ],
      keyPhrases: [
        {
          fr: "C'est le rush, dépêche-toi !",
          oral: "C'est le rush là, vite vite !",
          darija: "Hada rush, zerba !",
          english: "It's the rush, hurry up!"
        },
        {
          fr: "Dans deux minutes, chef !",
          oral: "Deux minutes chef, ça arrive !",
          darija: "Jouj d9aye9 chef !",
          english: "In two minutes, chef!"
        },
        {
          fr: "On tient le coup !",
          oral: "On tient le coup hein, allez !",
          darija: "Ghadi nsebrou !",
          english: "We hold on!"
        },
        {
          fr: "On va y arriver, en équipe.",
          oral: "On va y arriver, ensemble.",
          darija: "Ghadi nweslou, b équipe.",
          english: "We'll make it, as a team."
        },
        {
          fr: "Je suis en sueur.",
          oral: "Chuis en sueur de partout.",
          darija: "Ana 3er9an bezzaf.",
          english: "I'm sweating."
        },
        {
          fr: "Tu peux m'aider, s'il te plaît ?",
          oral: "Tu peux me donner un coup de main ?",
          darija: "T9der t3awenni 3afak ?",
          english: "Can you help me, please?"
        }
      ],
      vocab: [
        {
          fr: "le rush",
          darija: "rush / wa9t zham bezzaf",
          english: "the rush",
          defFr: "Le moment avec beaucoup de clients, tout va vite.",
          pos: "nom"
        },
        {
          fr: "complet",
          darija: "3amer / complet",
          english: "full / fully booked",
          defFr: "Toutes les tables sont prises.",
          pos: "adjectif"
        },
        {
          fr: "une file de clients",
          darija: "saf dyal clients",
          english: "a queue of customers",
          defFr: "Des gens qui attendent, les uns derrière les autres.",
          pos: "nom"
        },
        {
          fr: "tenir le coup",
          darija: "ysebber w ykemmel",
          english: "to hold on",
          defFr: "Continuer malgré la fatigue.",
          pos: "expression"
        },
        {
          fr: "la sueur",
          darija: "l3re9",
          english: "sweat",
          defFr: "L'eau sur la peau quand on travaille fort.",
          pos: "nom"
        },
        {
          fr: "survivre à",
          darija: "ynja mn",
          english: "to survive",
          defFr: "Passer un moment difficile et aller bien après.",
          pos: "verbe"
        },
        {
          fr: "le repos",
          darija: "rraha",
          english: "rest",
          defFr: "Un jour sans travail, pour se reposer.",
          pos: "nom"
        },
        {
          fr: "un panier",
          darija: "panier / sella",
          english: "a basket / rack",
          defFr: "Pour porter les verres ou la vaisselle.",
          pos: "nom"
        },
        {
          fr: "détester",
          darija: "ykreh",
          english: "to hate",
          defFr: "Ne pas aimer du tout.",
          pos: "verbe"
        },
        {
          fr: "un signe de la main",
          darija: "signe b lyed",
          english: "a wave",
          defFr: "Bouger la main pour dire bonjour de loin.",
          pos: "nom"
        }
      ],
      grammar: {
        title: "On va + infinitif : encourager l'équipe",
        note: {
          darija: "On va y arriver = ghadi nweslou. Sta3melha bach tchejje3 équipe.",
          english: "On va y arriver = we'll make it. Use it to encourage the team.",
          francais: "On va y arriver : on encourage l'équipe."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "est",
          tense: "present",
          infinitive: "être",
          person: "il"
        },
        {
          form: "détestait",
          tense: "imparfait",
          infinitive: "détester",
          person: "il"
        },
        {
          form: "respire",
          tense: "present",
          infinitive: "respirer",
          person: "il"
        },
        {
          form: "arrivent",
          tense: "present",
          infinitive: "arriver",
          person: "elles"
        },
        {
          form: "a survécu",
          tense: "passeCompose",
          infinitive: "survivre",
          person: "il"
        },
        {
          form: "revient",
          tense: "present",
          infinitive: "revenir",
          person: "il"
        },
        {
          form: "offre",
          tense: "present",
          infinitive: "offrir",
          person: "il"
        },
        {
          form: "je suis en sueur",
          tense: "present",
          infinitive: "être",
          person: "je"
        },
        {
          form: "te reposeras",
          tense: "futurSimple",
          infinitive: "se reposer",
          person: "tu"
        }
      ],
      expressions: [
        {
          text: "on tient le coup",
          darija: "ysebber w ykemmel",
          english: "to hold on",
          defFr: "Continuer malgré la fatigue."
        },
        {
          text: "on va y arriver",
          darija: "ghadi nweslou",
          english: "we'll make it",
          defFr: "On va réussir ensemble."
        },
        {
          text: "de la tête aux pieds",
          darija: "mn rassi l rejliya",
          english: "from head to toe",
          defFr: "Partout sur le corps."
        }
      ],
      extension: {
        line: "En dépit de l'affluence exceptionnelle, l'équipe a assuré un service impeccable.",
        question: "Comment s'est passé le service malgré le monde ?",
        answerHint: {
          darija: "Service daz mzyan bezzaf wakha zham kbir.",
          english: "Service went very well despite the crowd.",
          francais: "Le service était excellent malgré le monde."
        }
      }
    },
    {
      id: "resto-assiette-cassee",
      seasonId: "saison-restaurant",
      n: 5,
      titleFr: "L'assiette cassée",
      titleDarija: "Tbesil mkeser",
      titleEn: "The broken plate",
      emoji: "💥",
      scene: {
        darija: "Amine kaykesser tbesil b lghallat. Kayt3ellem yt3edder w yb9a hadi.",
        english: "Amine breaks a plate by mistake. He learns to apologise and stay calm.",
        francais: "Amine casse une assiette. Il apprend à s'excuser calmement."
      },
      paragraphs: [
        "Dimanche, pendant le service du midi, Amine porte une pile d'assiettes propres. Le sol est un peu mouillé près de la machine. Avant, il marchait vite partout sans regarder. Aujourd'hui, il fait attention, mais un accident peut toujours arriver.",
        "Soudain, une assiette glisse de ses mains et elle tombe par terre : crac ! Des morceaux de porcelaine partout. Amine devient rouge. Les clients regardent, Yassine s'arrête, et le silence dure deux secondes qui semblent deux heures.",
        "Amine respire et il dit calmement : « Pardon chef, c'est ma faute, je nettoie tout de suite. » Il prend le balai et la pelle, il ramasse les morceaux avec prudence et il met un panneau « sol mouillé » pour protéger les autres.",
        "Karim arrive, regarde le sol propre et dit : « Ça arrive à tout le monde, Amine. L'important, c'est de réagir vite et bien. » Le soir, Yassine raconte qu'il a cassé trois verres son premier mois. Amine rit : il n'est pas le seul !"
      ],
      dialogue: [
        {
          speaker: "Amine",
          formal: "Pardon chef, c'est ma faute, je nettoie tout de suite.",
          oral: "Pardon chef, c'est ma faute, je nettoie tout de suite, désolé hein.",
          darija: "Smeh liya chef, ghlati, ghadi nneddef daba.",
          english: "Sorry chef, it's my fault, I'll clean right away.",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Karim",
          formal: "Ça arrive à tout le monde, nettoie bien et fais attention.",
          oral: "Ça arrive à tout le monde hein, nettoie bien et fais gaffe après.",
          darija: "Kayw9e3 l kolchi, neddef mzyan w red balek.",
          english: "It happens to everyone, clean well and be careful.",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Yassine",
          formal: "Tu veux un coup de main pour ramasser les morceaux ?",
          oral: "Tu veux un coup de main pour les morceaux ou ça va ?",
          darija: "Bghit n3awnek tjme3 les morceaux ?",
          english: "Do you want a hand picking up the pieces?",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        },
        {
          speaker: "Amine",
          formal: "Oui, merci, et après je mettrai le panneau sol mouillé.",
          oral: "Oui merci, et après je mets le panneau sol mouillé, promis.",
          darija: "Ah choukran, w men be3d ghadi ndir panneau sol mouillé.",
          english: "Yes thanks, and then I'll put the wet floor sign.",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Amine casse une assiette devant tout le monde. Que fait-il ?",
          prompt: {
            darija: "Amine kesser tbesil 9oddam kolchi. Ach ydir ?",
            english: "Amine breaks a plate in front of everyone. What does he do?",
            francais: "Il casse une assiette. Que fait-il ?"
          },
          options: [
            {
              text: "Il s'excuse, il nettoie vite et il met le panneau sol mouillé.",
              outcome: {
                darija: "Yt3edder, yneddef b zerba w ydir panneau : reaction professionnelle.",
                english: "Apologising, cleaning fast and putting the sign: professional.",
                francais: "Il s'excuse et nettoie vite."
              },
              good: true
            },
            {
              text: "Il cache les morceaux sous la machine.",
              outcome: {
                darija: "Ykhebba les morceaux teht machine, khatar w machi honnête.",
                english: "Hiding pieces under the machine is dangerous and dishonest.",
                francais: "Cacher est dangereux."
              }
            },
            {
              text: "Il dit que c'est la faute de Yassine.",
              outcome: {
                darija: "Ygoul ghlat Yassine, équipe ghadi tf9ed ti9a fih.",
                english: "Blaming Yassine loses the team's trust.",
                francais: "L'équipe perd confiance."
              }
            }
          ]
        },
        {
          promptFr: "Comment éviter de casser la vaisselle ?",
          prompt: {
            darija: "Kifach ytjenneb ykesser vaisselle ?",
            english: "How to avoid breaking dishes?",
            francais: "Comment éviter de casser la vaisselle ?"
          },
          options: [
            {
              text: "Porter moins d'assiettes et regarder le sol mouillé.",
              outcome: {
                darija: "Yhez tbasel 9al w ychouf lard mfazzga : ahsan tari9a.",
                english: "Carrying fewer plates and watching the wet floor works.",
                francais: "Moins d'assiettes, attention au sol."
              },
              good: true
            },
            {
              text: "Courir encore plus vite avec une grande pile.",
              outcome: {
                darija: "Yijri b zerba kter b pile kbira, ghadi ykesser kter.",
                english: "Running faster with a big pile breaks more.",
                francais: "Plus vite, plus de casse."
              }
            },
            {
              text: "Ne plus jamais toucher les assiettes.",
              outcome: {
                darija: "Ma y9issch tbasel abadan, machi hada howa lhal.",
                english: "Never touching plates again is not the solution.",
                francais: "Ce n'est pas une solution."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Karim",
        npcLine: "Qu'est-ce qui s'est passé, Amine ?",
        prompt: {
          darija: "Fesser l chef b hodo2 : kessert tbesil, smeh liya, ghadi nneddef daba.",
          english: "Explain calmly to the chef: I broke a plate, sorry, I'll clean now.",
          francais: "Explique calmement : j'ai cassé une assiette, pardon, je nettoie."
        },
        keywordGroups: [
          [
            "pardon",
            "desole",
            "excusez"
          ],
          [
            "casse",
            "tombe",
            "glisse"
          ],
          [
            "faute",
            "sol mouille"
          ],
          [
            "nettoie",
            "ramasse",
            "balai"
          ]
        ],
        tenseMarkers: [
          "j'ai casse",
          "pardon"
        ],
        polite: "tu",
        modelFormal: "Pardon chef, j'ai cassé une assiette, elle a glissé. C'est ma faute, je nettoie tout de suite avec le balai.",
        modelOral: "Pardon chef, j'ai cassé une assiette, elle a glissé des mains, je nettoie tout de suite hein.",
        correction: {
          darija: "T3edder, fesser b kalimat 9sar, w goul ach ghadi tdir daba.",
          english: "Apologise, explain briefly, and say what you'll do now.",
          francais: "Excuse-toi, explique, dis ce que tu fais."
        }
      },
      questions: [
        {
          q: "Qu'est-ce qu'Amine casse dimanche ?",
          options: [
            "Un verre",
            "Une assiette",
            "Une chaise"
          ],
          answer: 1,
          whyDarija: "Kesser tbesil, tah l lard : crac.",
          whyEn: "He broke a plate; it fell: crack."
        },
        {
          q: "Que dit Amine au chef ?",
          options: [
            "Pardon chef, c'est ma faute, je nettoie",
            "Ce n'est pas moi",
            "Je pars à la maison"
          ],
          answer: 0,
          whyDarija: "Gal pardon chef ghlati ghadi nneddef daba.",
          whyEn: "He said sorry chef, my fault, I'll clean now."
        },
        {
          q: "Qu'est-ce qu'il met après le nettoyage ?",
          options: [
            "Un panneau sol mouillé",
            "Une affiche de cinéma",
            "Rien"
          ],
          answer: 0,
          whyDarija: "Dar panneau sol mouillé bach yhmi les autres.",
          whyEn: "He put a wet floor sign to protect others."
        },
        {
          q: "Qu'est-ce que Yassine raconte le soir ?",
          options: [
            "Il a cassé trois verres son premier mois",
            "Il déteste Amine",
            "Il quitte le restaurant"
          ],
          answer: 0,
          whyDarija: "Gal belli kesser tlata kisan f awel chhar dyalo.",
          whyEn: "He said he broke three glasses his first month."
        }
      ],
      keyPhrases: [
        {
          fr: "Pardon chef, c'est ma faute.",
          oral: "Pardon chef, c'est ma faute, désolé.",
          darija: "Smeh liya chef, ghlati.",
          english: "Sorry chef, it's my fault."
        },
        {
          fr: "Je nettoie tout de suite.",
          oral: "Je nettoie tout de suite, promis.",
          darija: "Ghadi nneddef daba.",
          english: "I'll clean right away."
        },
        {
          fr: "Ça arrive à tout le monde.",
          oral: "Ça arrive à tout le monde hein.",
          darija: "Kayw9e3 l kolchi.",
          english: "It happens to everyone."
        },
        {
          fr: "Attention, le sol est mouillé.",
          oral: "Fais gaffe, le sol est mouillé là.",
          darija: "Red balek, lard mfazzga.",
          english: "Careful, the floor is wet."
        },
        {
          fr: "Tu veux un coup de main ?",
          oral: "Tu veux un coup de main ou ça va ?",
          darija: "Bghit n3awnek ?",
          english: "Do you want a hand?"
        },
        {
          fr: "Je vais faire plus attention.",
          oral: "Je vais faire plus gaffe, promis.",
          darija: "Ghadi nred bali kter.",
          english: "I'll be more careful."
        }
      ],
      vocab: [
        {
          fr: "casser",
          darija: "ykesser",
          english: "to break",
          defFr: "Mettre en morceaux, par accident souvent.",
          pos: "verbe"
        },
        {
          fr: "une pile d'assiettes",
          darija: "pile dyal tbasel",
          english: "a stack of plates",
          defFr: "Beaucoup d'assiettes les unes sur les autres.",
          pos: "nom"
        },
        {
          fr: "glisser",
          darija: "ytzehle9",
          english: "to slip",
          defFr: "Tomber parce que c'est mouillé ou lisse.",
          pos: "verbe"
        },
        {
          fr: "les morceaux",
          darija: "les morceaux / ajza2 mkesra",
          english: "the pieces",
          defFr: "Les petites parties d'une chose cassée.",
          pos: "nom"
        },
        {
          fr: "s'excuser",
          darija: "yt3edder",
          english: "to apologise",
          defFr: "Dire pardon quand on fait une faute.",
          pos: "verbe"
        },
        {
          fr: "un balai",
          darija: "balai / chettaba",
          english: "a broom",
          defFr: "Pour nettoyer le sol.",
          pos: "nom"
        },
        {
          fr: "ramasser",
          darija: "yjme3 mn lard",
          english: "to pick up",
          defFr: "Prendre ce qui est par terre.",
          pos: "verbe"
        },
        {
          fr: "un panneau",
          darija: "panneau / lawha",
          english: "a sign",
          defFr: "Un papier ou un objet qui donne une information.",
          pos: "nom"
        },
        {
          fr: "réagir",
          darija: "yreacti / ydir haja b zerba",
          english: "to react",
          defFr: "Faire quelque chose vite après un problème.",
          pos: "verbe"
        },
        {
          fr: "calmement",
          darija: "b hodo2",
          english: "calmly",
          defFr: "Sans paniquer, doucement.",
          pos: "adverbe"
        }
      ],
      grammar: {
        title: "S'excuser au travail : pardon, c'est ma faute",
        note: {
          darija: "T3edder b wadouh : pardon chef, c'est ma faute, je nettoie. Ma tkhebba walou.",
          english: "Apologise clearly: pardon chef, c'est ma faute, je nettoie. Hide nothing.",
          francais: "Pardon chef, c'est ma faute, je nettoie."
        },
        linkView: "oral"
      },
      tenses: [
        {
          form: "porte",
          tense: "present",
          infinitive: "porter",
          person: "il"
        },
        {
          form: "marchait",
          tense: "imparfait",
          infinitive: "marcher",
          person: "il"
        },
        {
          form: "glisse",
          tense: "present",
          infinitive: "glisser",
          person: "elle"
        },
        {
          form: "tombe",
          tense: "present",
          infinitive: "tomber",
          person: "elle"
        },
        {
          form: "a cassé",
          tense: "passeCompose",
          infinitive: "casser",
          person: "il"
        },
        {
          form: "mettrai",
          tense: "futurSimple",
          infinitive: "mettre",
          person: "je"
        },
        {
          form: "nettoie",
          tense: "present",
          infinitive: "nettoyer",
          person: "je"
        },
        {
          form: "regardent",
          tense: "present",
          infinitive: "regarder",
          person: "ils"
        },
        {
          form: "arrive",
          tense: "present",
          infinitive: "arriver",
          person: "il"
        }
      ],
      expressions: [
        {
          text: "c'est ma faute",
          darija: "ghlati ana",
          english: "it's my fault",
          defFr: "C'est moi le responsable."
        },
        {
          text: "ça arrive à tout le monde",
          darija: "kayw9e3 l kolchi",
          english: "it happens to everyone",
          defFr: "Tout le monde fait des erreurs."
        },
        {
          text: "un coup de main",
          darija: "mossa3ada sgira",
          english: "a hand / help",
          defFr: "Une petite aide."
        }
      ],
      extension: {
        line: "Plutôt que de chercher un coupable, le chef a salué la réactivité de son employé.",
        question: "Qu'est-ce que le chef a apprécié ?",
        answerHint: {
          darija: "Chef 3jbo belli Amine t3edder w neddef b zerba.",
          english: "The chef liked that Amine apologised and cleaned fast.",
          francais: "Il a apprécié sa réaction rapide."
        }
      }
    },
    {
      id: "resto-fermeture-planning",
      seasonId: "saison-restaurant",
      n: 6,
      titleFr: "Fermeture et planning",
      titleDarija: "Fermeture w planning",
      titleEn: "Closing and schedule",
      emoji: "🌙",
      scene: {
        darija: "Lil, Amine kayneddef w kaysewwel 3la planning w heures sup b adab.",
        english: "Evening, Amine cleans and asks about the schedule and overtime politely.",
        francais: "Le soir, Amine nettoie et demande le planning et les heures sup."
      },
      paragraphs: [
        "Lundi soir, après le dernier service, Amine aide Yassine à fermer le restaurant. Ils nettoient la cuisine, ils vident les poubelles et ils rangent les produits. Avant, Amine partait vite après le travail. Maintenant, il connaît le rituel de la fermeture.",
        "Karim affiche le planning de la semaine prochaine sur le mur. Amine regarde ses horaires : mardi, jeudi, vendredi et samedi soir. « Chef, excusez-moi, samedi dernier j'ai fait deux heures supplémentaires. Elles seront sur ma paie ? » demande-t-il poliment.",
        "Karim vérifie le cahier des heures et il sourit : « Oui Amine, tout est noté. Tu recevras ta paie à la fin du mois, avec les heures sup. » Amine est soulagé : poser une question polie, ce n'est pas un problème, c'est normal.",
        "En fermant la porte, Yassine dit : « La semaine prochaine, on aura encore un gros samedi. » Amine rit et il répond : « On tiendra le coup, comme toujours. » Il rentrera chez lui, il appellera Khaoula et il dormira comme un bébé."
      ],
      dialogue: [
        {
          speaker: "Karim",
          formal: "Le planning de la semaine prochaine est sur le mur.",
          oral: "Le planning de la semaine prochaine, il est sur le mur là.",
          darija: "Planning dyal semaine jaya 3la lhit.",
          english: "Next week's schedule is on the wall.",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Amine",
          formal: "Excusez-moi chef, mes heures supplémentaires seront sur ma paie ?",
          oral: "Pardon chef, mes heures sup de samedi, elles seront sur ma paie ?",
          darija: "Smeh liya chef, heures sup dyali ghadi ykounou f paie ?",
          english: "Excuse me chef, will my overtime hours be on my pay?",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Karim",
          formal: "Oui, tout est noté dans le cahier des heures, ne t'inquiète pas.",
          oral: "Oui oui, tout est noté dans le cahier, t'inquiète pas.",
          darija: "Ah, kolchi mkteb f cahier dyal les heures, ma tkhafch.",
          english: "Yes, everything is noted in the hours notebook, don't worry.",
          register: {
            darija: "Chef kayheder b zerba w b tu f cuisine, walakin nta jawbo b adab : oui chef. Barra lkhedma, vous ahsan.",
            english: "The chef speaks fast with tu in the kitchen, but you answer politely: oui chef. Outside work, vous is safer.",
            francais: "Le chef dit tu dans la cuisine, mais on répond poliment : oui chef."
          }
        },
        {
          speaker: "Yassine",
          formal: "La semaine prochaine, on aura encore un gros samedi !",
          oral: "La semaine prochaine, encore un gros samedi hein, prépare-toi !",
          darija: "Semaine jaya, mazal sebt kbir !",
          english: "Next week we'll have another big Saturday!",
          register: {
            darija: "M3a collègue wla sahbek : tu w l oral (chuis, t'as, y'a) normal w naturel.",
            english: "With a colleague or friend: tu and spoken forms (chuis, t'as, y'a) are normal and natural.",
            francais: "Avec un collègue ou un ami, on dit tu et on parle vite : chuis, t'as, y'a."
          }
        }
      ],
      decisions: [
        {
          promptFr: "Amine veut savoir pour ses heures supplémentaires. Que fait-il ?",
          prompt: {
            darija: "Amine bgha y3ref 3la heures sup. Ach ydir ?",
            english: "Amine wants to know about overtime. What does he do?",
            francais: "Il veut savoir pour les heures sup. Que fait-il ?"
          },
          options: [
            {
              text: "Il pose la question poliment au chef, avec les faits.",
              outcome: {
                darija: "Ysouwel chef b adab w b les faits : sebt, jouj sa3at.",
                english: "Asking politely with facts: Saturday, two hours.",
                francais: "Il demande poliment avec les faits."
              },
              good: true
            },
            {
              text: "Il ne dit rien et il reste inquiet pendant des semaines.",
              outcome: {
                darija: "Ma ygoul walo w yb9a 9al9an semaines kamlin.",
                english: "Saying nothing leaves him worried for weeks.",
                francais: "Il reste inquiet longtemps."
              }
            },
            {
              text: "Il crie devant les clients : « Et ma paie ?! »",
              outcome: {
                darija: "Yghawwet 9oddam clients, machi professionnel.",
                english: "Shouting in front of customers is unprofessional.",
                francais: "Crier devant les clients n'est pas pro."
              }
            }
          ]
        },
        {
          promptFr: "C'est l'heure de la fermeture. Que fait l'équipe ?",
          prompt: {
            darija: "Wa9t fermeture. Ach katdir équipe ?",
            english: "It's closing time. What does the team do?",
            francais: "C'est la fermeture. Que fait l'équipe ?"
          },
          options: [
            {
              text: "Nettoyer, vider les poubelles, ranger, puis fermer.",
              outcome: {
                darija: "Ynedfou, ykhewou poubelles, yrtebou, w yseddou.",
                english: "Clean, empty bins, tidy, then close.",
                francais: "Nettoyer, ranger, fermer."
              },
              good: true
            },
            {
              text: "Partir vite et laisser la cuisine sale.",
              outcome: {
                darija: "Ymchiw b zerba w ykhelliw cuisine moskha l ghadda.",
                english: "Leaving fast leaves a dirty kitchen for tomorrow.",
                francais: "La cuisine sale pour demain."
              }
            },
            {
              text: "Manger tout ce qui reste dans le frigo.",
              outcome: {
                darija: "Yaklou kolchi li b9a f frigo, chef ghadi ygheddeb.",
                english: "Eating everything in the fridge angers the chef.",
                francais: "Le chef va se fâcher."
              }
            }
          ]
        }
      ],
      roleplay: {
        npc: "Karim",
        npcLine: "Tu as une question sur le planning, Amine ?",
        prompt: {
          darija: "Souwel chef b adab 3la planning semaine jaya w heures sup w paie.",
          english: "Ask the chef politely about next week's schedule, overtime and pay.",
          francais: "Demande poliment le planning, les heures sup et la paie."
        },
        keywordGroups: [
          [
            "planning",
            "semaine prochaine"
          ],
          [
            "horaires",
            "samedi",
            "jours"
          ],
          [
            "heures supplementaires",
            "heures sup"
          ],
          [
            "paie",
            "salaire",
            "merci"
          ]
        ],
        tenseMarkers: [
          "excusez-moi",
          "merci"
        ],
        polite: "tu",
        modelFormal: "Excusez-moi chef, je regarde le planning de la semaine prochaine. Mes heures supplémentaires de samedi seront sur ma paie ? Merci beaucoup.",
        modelOral: "Pardon chef, pour le planning de la semaine prochaine, et mes heures sup de samedi, elles sont sur la paie ? Merci hein.",
        correction: {
          darija: "Souwel b adab w b les faits : nhar, sa3at, w goul merci.",
          english: "Ask politely with facts: day, hours, and say merci.",
          francais: "Demande poliment avec le jour et les heures."
        }
      },
      questions: [
        {
          q: "Que fait l'équipe à la fermeture ?",
          options: [
            "Elle nettoie, vide les poubelles et range",
            "Elle danse dans la cuisine",
            "Elle ouvre les portes"
          ],
          answer: 0,
          whyDarija: "Kaynedfou, kaykhewou poubelles w kayrtebou.",
          whyEn: "They clean, empty bins and tidy."
        },
        {
          q: "Quels jours Amine travaille la semaine prochaine ?",
          options: [
            "Mardi, jeudi, vendredi et samedi soir",
            "Seulement lundi",
            "Tous les jours"
          ],
          answer: 0,
          whyDarija: "Planning : tlat, lkhamis, jom3a w sebt f lil.",
          whyEn: "Schedule: Tuesday, Thursday, Friday and Saturday evening."
        },
        {
          q: "Qu'est-ce qu'Amine demande au chef ?",
          options: [
            "Si ses heures sup seront sur sa paie",
            "Un nouveau téléphone",
            "Des vacances"
          ],
          answer: 0,
          whyDarija: "Souwel wach heures sup ghadi ykounou f paie.",
          whyEn: "He asked if overtime will be on his pay."
        },
        {
          q: "Quand Amine recevra sa paie ?",
          options: [
            "À la fin du mois",
            "Demain matin",
            "Dans un an"
          ],
          answer: 0,
          whyDarija: "Paie f akhir chhar, m3a heures sup.",
          whyEn: "Pay at the end of the month, with overtime."
        }
      ],
      keyPhrases: [
        {
          fr: "Le planning est sur le mur.",
          oral: "Le planning, il est sur le mur là.",
          darija: "Planning 3la lhit.",
          english: "The schedule is on the wall."
        },
        {
          fr: "Quels sont mes horaires la semaine prochaine ?",
          oral: "C'est quoi mes horaires la semaine prochaine ?",
          darija: "Ach homa horaires dyali semaine jaya ?",
          english: "What are my hours next week?"
        },
        {
          fr: "Mes heures supplémentaires seront sur ma paie ?",
          oral: "Mes heures sup, elles sont sur la paie ?",
          darija: "Heures sup dyali ghadi ykounou f paie ?",
          english: "Will my overtime be on my pay?"
        },
        {
          fr: "Tout est noté dans le cahier.",
          oral: "Tout est noté dans le cahier, t'inquiète.",
          darija: "Kolchi mkteb f cahier.",
          english: "Everything is noted in the notebook."
        },
        {
          fr: "On ferme le restaurant à quelle heure ?",
          oral: "On ferme à quelle heure ce soir ?",
          darija: "F achmen sa3a kanseddou restaurant ?",
          english: "What time do we close the restaurant?"
        },
        {
          fr: "Merci chef, bonne soirée !",
          oral: "Merci chef, bonne soirée hein !",
          darija: "Choukran chef, bonne soirée !",
          english: "Thanks chef, have a good evening!"
        }
      ],
      vocab: [
        {
          fr: "la fermeture",
          darija: "fermeture / seddan",
          english: "closing",
          defFr: "Le moment où on ferme le restaurant le soir.",
          pos: "nom"
        },
        {
          fr: "le planning",
          darija: "planning dyal lkhedma",
          english: "the schedule",
          defFr: "Les jours et heures de travail de chacun.",
          pos: "nom"
        },
        {
          fr: "les heures supplémentaires",
          darija: "heures sup / sa3at zayda",
          english: "overtime hours",
          defFr: "Des heures de travail en plus, payées en plus.",
          pos: "nom"
        },
        {
          fr: "la paie",
          darija: "paie / salaire dyal chhar",
          english: "the pay",
          defFr: "L'argent du travail, souvent à la fin du mois.",
          pos: "nom"
        },
        {
          fr: "vider les poubelles",
          darija: "ykhewi poubelles",
          english: "to empty the bins",
          defFr: "Enlever les sacs sales et mettre des sacs propres.",
          pos: "verbe"
        },
        {
          fr: "afficher",
          darija: "y3elle9 3la lhit",
          english: "to display / post",
          defFr: "Mettre un papier sur le mur pour que tous le voient.",
          pos: "verbe"
        },
        {
          fr: "soulagé",
          darija: "mertah / soulagé",
          english: "relieved",
          defFr: "Content parce que le problème est fini.",
          pos: "adjectif"
        },
        {
          fr: "un rituel",
          darija: "rituel / 3ada kol nhar",
          english: "a ritual",
          defFr: "Les mêmes gestes, chaque jour, dans le même ordre.",
          pos: "nom"
        },
        {
          fr: "noté",
          darija: "mkteb / noté",
          english: "noted down",
          defFr: "Écrit dans un cahier pour ne pas oublier.",
          pos: "adjectif"
        },
        {
          fr: "dormir comme un bébé",
          darija: "yne3es bhal bébé",
          english: "to sleep like a baby",
          defFr: "Dormir très bien, profondément.",
          pos: "expression"
        }
      ],
      grammar: {
        title: "Futur simple pour le planning : je travaillerai, on aura",
        note: {
          darija: "Planning jay : on aura, tu recevras, elles seront. Futur simple.",
          english: "Future schedule: on aura, tu recevras, elles seront. Futur simple.",
          francais: "On aura, tu recevras, elles seront : c'est le futur."
        },
        linkView: "verbs"
      },
      tenses: [
        {
          form: "aide",
          tense: "present",
          infinitive: "aider",
          person: "il"
        },
        {
          form: "partait",
          tense: "imparfait",
          infinitive: "partir",
          person: "il"
        },
        {
          form: "connaît",
          tense: "present",
          infinitive: "connaître",
          person: "il"
        },
        {
          form: "affiche",
          tense: "present",
          infinitive: "afficher",
          person: "il"
        },
        {
          form: "ai fait",
          tense: "passeCompose",
          infinitive: "faire",
          person: "je"
        },
        {
          form: "seront",
          tense: "futurSimple",
          infinitive: "être",
          person: "elles"
        },
        {
          form: "recevras",
          tense: "futurSimple",
          infinitive: "recevoir",
          person: "tu"
        },
        {
          form: "aura",
          tense: "futurSimple",
          infinitive: "avoir",
          person: "on"
        },
        {
          form: "regarde",
          tense: "present",
          infinitive: "regarder",
          person: "il"
        }
      ],
      expressions: [
        {
          text: "la semaine prochaine",
          darija: "semaine jaya",
          english: "next week",
          defFr: "La semaine après celle-ci."
        },
        {
          text: "à la fin du mois",
          darija: "f akhir chhar",
          english: "at the end of the month",
          defFr: "Les derniers jours du mois."
        },
        {
          text: "dormira comme un bébé",
          darija: "yne3es bhal bébé",
          english: "to sleep like a baby",
          defFr: "Dormir très profondément."
        }
      ],
      extension: {
        line: "Fort de cette première semaine, Amine envisage désormais de se former aux métiers de la cuisine.",
        question: "Qu'est-ce qu'Amine envisage pour la suite ?",
        answerHint: {
          darija: "Kayfekker yet3ellem métiers dyal cuisine w yet9eddem.",
          english: "He's thinking of training in kitchen jobs and progressing.",
          francais: "Il veut se former à la cuisine."
        }
      }
    }
  ]
};

export const seasonsA: Season[] = [emploiSeason, restaurantSeason];
