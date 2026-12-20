import type { GrammarLesson, GrammarQuestion } from "../lib/types";

/**
 * T3allem lessons expansion (data only — UI wired by coordinator).
 * - grammarLessonsExtra: 20 new deep/applied lessons (gx- ids), filling thin
 *   groups next to the existing 42 (28 core in grammar.ts + 14 level lessons).
 * - grammarCategories: groups ALL 62 grammar lessons, each in exactly one.
 * - categoryLessons / categoryPhrases: 4-step lesson path + authored phrases
 *   for every vocab category in data/content.ts (25).
 * - oralLessons: one lesson per oral section in data/oral.ts (10).
 * Written guides only — no audio.
 */

const q = (
  question: string,
  options: string[],
  answer: number,
  whyDarija: string,
  whyEn: string,
): GrammarQuestion => ({ q: question, options, answer, whyDarija, whyEn });

const b = (heading: string, lines: string[]) => ({ heading, lines });

export const grammarLessonsExtra: GrammarLesson[] = [
  {
    id: "gx-partitifs-deep",
    titleFr: "Du, de la, des… ou de ? (partitifs en vrai)",
    titleDarija: "Du / de la / des wla ghir de? Lfar9 li kaykhellik tcommandi b thi9a",
    titleEn: "Partitives in real life: du / de la / des vs de",
    emoji: "🥖",
    introDarija:
      "F souk wla f restaurant, ghadi tgol «je voudrais du pain». Walakin «je ne mange pas de pain» w «beaucoup de monde». Had lesson ghadi ykhellik t3raf imta du w imta de, bla ma tfakker bzaf.",
    introEn:
      "At the market or restaurant you say «je voudrais du pain», but «je ne mange pas de pain» and «beaucoup de monde». This lesson makes du vs de automatic.",
    blocks: [
      b("1) Quantité machi m7addda = du / de la / de l' / des", [
        "Je voudrais du pain et de la salade. — bghit khobz w salade (chwiya, machi m7added) / I'd like some bread and salad",
        "Elle boit de l'eau. — katshrab lma / She drinks water (de l' 9bal voyelle)",
        "Il y a des clients dans le restaurant. — kaynin clients f restaurant / There are customers in the restaurant",
        "Astuce: ila ymken tgol «chwiya men» wla «some», sta3mel du/de la/des.",
      ]),
      b("2) Négation w quantité = ghir de (d')", [
        "Je ne mange pas de viande. — ma kanakolch l7am / I don't eat meat (pas + de, machi du!)",
        "Il n'y a plus de café. — ma b9ach l9ahwa / There's no coffee left",
        "Beaucoup de travail, un peu de sucre, assez de temps. — bzaf dyal lkhedma... / a lot of work, a little sugar, enough time",
        "Combien d'enfants ? — ch7al dyal drari? / How many children?",
      ]),
      b("3) Aimer / préférer = le / la / les (l7aja b shakl 3am)", [
        "J'aime le café. — kan7ebb l9ahwa (b shakl 3am) / I like coffee (in general)",
        "Je bois du café le matin. — kanshrab 9ahwa f sba7 (quantité) / I drink coffee in the morning (some)",
        "Elle préfère la salade. — katfaddel salade / She prefers salad",
        "Lfar9: aimer/préférer/détester → le/la/les. Manger/boire/acheter (quantité) → du/de la/des.",
      ]),
    ],
    table: {
      caption: "Partitif — résumé rapide",
      rows: [
        ["masculin", "du pain, du café"],
        ["féminin", "de la salade, de la viande"],
        ["voyelle / h muet", "de l'eau, de l'huile"],
        ["pluriel", "des clients, des pommes"],
        ["négation / quantité", "pas de pain, beaucoup de monde"],
      ],
    },
    questions: [
      q("Je mange ___ pain le matin.", ["du", "de", "le pain du"], 0, "Quantité machi m7addda: du pain.", "An unspecified amount: du pain."),
      q("Je ne mange pas ___ pain.", ["du", "de", "des"], 1, "Men be3d pas, du kaywelli de: pas de pain.", "After pas, du becomes de: pas de pain."),
      q("J'aime ___ café.", ["du", "de", "le"], 2, "Aimer + le (l7aja b shakl 3am).", "Aimer takes le (the thing in general)."),
      q("Elle boit ___ eau.", ["de la", "de l'", "du"], 1, "Eau kaybda b voyelle: de l'eau.", "Eau starts with a vowel: de l'eau."),
      q("Il y a beaucoup ___ monde aujourd'hui.", ["des", "du", "de"], 2, "Beaucoup + de dima.", "Beaucoup is always followed by de."),
      q("Tu veux ___ fromage ?", ["du", "de", "le fromage du"], 0, "Quantité: du fromage.", "An amount: du fromage."),
    ],
    level: "A1",
  },
  {
    id: "gx-possessifs-deep",
    titleFr: "Mon, ma, mes… et le mien (possessifs en vrai)",
    titleDarija: "Mon/ma/mes w le mien: tgol «dyali» bla ghalat",
    titleEn: "Possessives in real life: mon/ma/mes and le mien",
    emoji: "🎒",
    introDarija:
      "«C'est mon sac, c'est le mien, il est à moi» — tlata dyal tri9an bach tgol dyali. W l piège lkbira: «mon amie» machi «ma amie». Had lesson ghadi ysalle7 lik hadchi kamel.",
    introEn:
      "«C'est mon sac, c'est le mien, il est à moi» — three ways to say “mine”. And the big trap: «mon amie», not «ma amie». This lesson fixes all of it.",
    blocks: [
      b("1) Mon / ma / mes — kaytbeddel 3la hsab lkelma, machi 3la hsabek", [
        "mon livre (masculin), ma voiture (féminin), mes enfants (pluriel) — ktabi, tonobilti, wladi / my book, my car, my children",
        "ton / ta / tes (dyalek), son / sa / ses (dyalo/dyalha — nafs lkelma!)",
        "notre appartement, votre travail, leur maison / leurs enfants",
        "Attention: son/sa ma kaygolch wach rajol wla mra: sa voiture = tonobilto wla tonobiltha, 3la hsab contexte.",
      ]),
      b("2) L piège: mon amie, mon école (féminin + voyelle = mon)", [
        "C'est mon amie Sara. — hadi sa7bti Sara / This is my friend Sara (amie féminin walakin kaybda b voyelle → mon)",
        "mon école, mon adresse, mon histoire — nafs l9a3ida",
        "Walakin: ma mère, ma sœur, ma maison (consonne → ma).",
      ]),
      b("3) Le mien / à moi — «dyali» bla ma t3awed lkelma", [
        "Ce sac est à moi. — had sac dyali / This bag is mine (à moi = sahla w wadha)",
        "C'est le mien. / C'est la mienne. / Ce sont les miens. — howa dyali / It's mine",
        "Ton téléphone est là, le mien est dans la cuisine. — téléphone dyalek tema, dyali f lkouzina / Your phone is there, mine is in the kitchen",
      ]),
    ],
    table: {
      caption: "Possessifs — résumé",
      rows: [
        ["je", "mon / ma / mes"],
        ["tu", "ton / ta / tes"],
        ["il / elle", "son / sa / ses"],
        ["nous", "notre / notre / nos"],
        ["vous", "votre / votre / vos"],
        ["ils / elles", "leur / leur / leurs"],
      ],
    },
    questions: [
      q("C'est ___ livre. (my book)", ["ma", "mon", "mes"], 1, "Livre masculin singulier: mon livre.", "Livre is masculine singular: mon livre."),
      q("C'est ___ amie Sara. (my friend)", ["ma", "mes", "mon"], 2, "Amie féminin walakin kaybda b voyelle: mon amie.", "Amie is feminine but starts with a vowel: mon amie."),
      q("Ce sac est à moi, c'est ___.", ["le mien", "mon", "à mon"], 0, "Bla ma t3awed sac: c'est le mien.", "Without repeating sac: c'est le mien."),
      q("Ils aiment ___ enfants. (their children)", ["leur", "leurs", "ses"], 1, "Enfants pluriel: leurs enfants.", "Enfants is plural: leurs enfants."),
      q("C'est la voiture de Sara, c'est ___ voiture.", ["son", "sa", "ses"], 1, "Voiture féminin singulier: sa voiture (dyal Sara).", "Voiture is feminine singular: sa voiture (Sara's)."),
      q("Nous avons ___ appartement à Paris. (our)", ["nos", "notre", "votre"], 1, "Appartement singulier m3a nous: notre.", "Singular with nous: notre appartement."),
    ],
    level: "A1",
  },
  {
    id: "gx-demonstratifs",
    titleFr: "Ce, cet, cette, ces — montrer les choses",
    titleDarija: "Ce/cet/cette/ces: tgol «hada/hadi/hado» b lfrançais",
    titleEn: "Ce, cet, cette, ces — pointing at things",
    emoji: "👉",
    introDarija:
      "F souk: «je voudrais ce pain, cette pomme, ces chaussures». W ila bghiti tferre9 bin joj: «celui-ci wla celui-là?» Had lesson ghadi y3tik tri9a sahla bach tbeiyen ay 7aja.",
    introEn:
      "At the market: «je voudrais ce pain, cette pomme, ces chaussures». And to choose between two: «celui-ci ou celui-là?» This lesson gives you an easy way to point at anything.",
    blocks: [
      b("1) Ce / cet / cette / ces — 3la hsab lkelma", [
        "ce pain, ce livre (masculin + consonne) — had lkhobz / this bread",
        "cet appartement, cet hôtel (masculin + voyelle wla h muet) — had l'appartement / this flat",
        "cette pomme, cette voiture (féminin) — had tteffa7a / this apple",
        "ces chaussures, ces enfants (pluriel) — had ssabbat / these shoes",
      ]),
      b("2) -ci (9rib) w -là (b3id) — tferre9 bin joj", [
        "Je voudrais ce pain-ci, pas celui-là. — bghit had lkhobz hada, machi dak / I want this bread, not that one",
        "Cette chambre-ci est plus grande. — had lbit hada kber / This room is bigger",
        "F l'oral, les Français kaygolo ghir «celui-là» bzaf, 7ta ila l7aja 9riba.",
      ]),
      b("3) Celui / celle / ceux / celles — bla ma t3awed lkelma", [
        "Quel sac ? — Celui-ci. — achmen sac? Hada / Which bag? This one",
        "Quelle robe ? — Celle-là. — achmen robe? Dik / Which dress? That one",
        "Ceux qui travaillent ici sont gentils. — li kaykhdmo hna zwinin / Those who work here are kind",
      ]),
    ],
    table: {
      caption: "Démonstratifs — résumé",
      rows: [
        ["masculin + consonne", "ce pain"],
        ["masculin + voyelle", "cet appartement"],
        ["féminin", "cette pomme"],
        ["pluriel", "ces chaussures"],
        ["pronom", "celui-ci / celle-là / ceux / celles"],
      ],
    },
    questions: [
      q("___ appartement est petit. (this flat)", ["Ce", "Cet", "Cette"], 1, "Appartement masculin + voyelle: cet appartement.", "Masculine + vowel: cet appartement."),
      q("___ femme travaille ici. (this woman)", ["Ce", "Cet", "Cette"], 2, "Femme féminin: cette femme.", "Femme is feminine: cette femme."),
      q("Je voudrais ___ chaussures. (these shoes)", ["ce", "cette", "ces"], 2, "Chaussures pluriel: ces chaussures.", "Chaussures is plural: ces chaussures."),
      q("___ stylo est à moi. (this pen)", ["Ce", "Cet", "Ces"], 0, "Stylo masculin + consonne: ce stylo.", "Masculine + consonant: ce stylo."),
      q("Je préfère celui-___ , il est plus grand. (this one, near me)", ["là", "ci", "ce"], 1, "9rib menni: celui-ci. B3id: celui-là.", "Near me: celui-ci. Far: celui-là."),
      q("___-ci est plus grand que l'autre. (this one, masculine)", ["Celle", "Celui", "Ces"], 1, "Masculin singulier: celui-ci.", "Masculine singular: celui-ci."),
    ],
    level: "A1",
  },
  {
    id: "gx-questions-formes",
    titleFr: "Poser des questions : intonation, est-ce que, inversion",
    titleDarija: "Kifach tsawwel: 3 tri9an, w imta tsta3mel koul wa7da",
    titleEn: "Asking questions: intonation, est-ce que, inversion",
    emoji: "❓",
    introDarija:
      "«Tu habites où ?» m3a shabek, «Où est-ce que vous habitez ?» m3a recruteur, «Où habitez-vous ?» f lettre officielle. Tlata dyal tri9an, nafs lma3na — lfar9 ghir f niveau dyal politesse.",
    introEn:
      "«Tu habites où ?» with friends, «Où est-ce que vous habitez ?» with a recruiter, «Où habitez-vous ?» in an official letter. Three ways, same meaning — only the politeness level changes.",
    blocks: [
      b("1) Intonation — l'oral m3a shab (sahla)", [
        "Tu habites où ? — fin saken? / Where do you live? (kelma dyal sou2al f lakher)",
        "Tu viens quand ? Tu fais quoi ? — imta ghadi tji? Chnou katdir? / When are you coming? What are you doing?",
        "Vous travaillez ici ? — katkhadem hna? (ghir sout kaytla3 f lakher) / Do you work here?",
      ]),
      b("2) Est-ce que — neutre w poli, tsta3melha dima", [
        "Où est-ce que vous habitez ? — fin saken (poli)? / Where do you live?",
        "Est-ce que vous parlez français ? — wach katheder français? / Do you speak French?",
        "Qu'est-ce que vous faites ? — chnou katdir? / What do you do? (quoi → qu'est-ce que f lbedya)",
        "Astuce: ila chakkiti, est-ce que dima s7i7a w polie.",
      ]),
      b("3) Inversion — formel (entretien, administration, écrit)", [
        "Où habitez-vous ? — fin saken? (formel) / Where do you live? (formal)",
        "Voulez-vous du café ? — bghiti 9ahwa? / Would you like coffee?",
        "Comment allez-vous ? — kif dayr? (la phrase lclassique) / How are you?",
        "M3a il/elle + voyelle, zid -t-: Où travaille-t-il ? — fin kaykhadem? / Where does he work?",
      ]),
      b("4) Les mots de question — quel, pourquoi, combien", [
        "Quel est ton nom ? Quelle heure est-il ? — chnou smiytek? Ch7al ssa3a? / What's your name? What time is it?",
        "Pourquoi tu es en retard ? — Parce que le bus est en retard. / Why are you late? Because the bus is late",
        "Combien ça coûte ? Combien de temps ? — bch7al? Ch7al dyal lwa9t? / How much? How long?",
      ]),
    ],
    questions: [
      q("___ tu habites ? (where)", ["Où", "Qui", "Quand"], 0, "Lieu = où. Qui = chkoun, quand = imta.", "Place = où. Qui = who, quand = when."),
      q("Est-ce que vous ___ français ?", ["parle", "parlez", "parlent"], 1, "Vous + parlez.", "Vous takes parlez."),
      q("___-vous du café ? (inversion, formel)", ["Voulez", "Vouloir", "Veut"], 0, "Inversion: verbe + vous: Voulez-vous ?", "Inversion: verb + vous: Voulez-vous ?"),
      q("___ heure est-il ?", ["Quel", "Quelle", "Quoi"], 1, "Heure féminin: quelle heure.", "Heure is feminine: quelle heure."),
      q("___ est ton nom ?", ["Quelle", "Quel", "Qui"], 1, "Nom masculin: quel est ton nom ?", "Nom is masculine: quel est ton nom ?"),
      q("Pourquoi tu es en retard ? — ___ le bus est en retard.", ["Parce que", "Pour", "Quand"], 0, "Pourquoi → parce que.", "Pourquoi is answered with parce que."),
    ],
    level: "A1",
  },
  {
    id: "gx-negation-plus-jamais-rien",
    titleFr: "Ne… plus, jamais, rien, personne",
    titleDarija: "Ma b9ach, 3emmer, walo, 7ta wa7ed — négation kamla f lwa9i3",
    titleEn: "Ne… plus, jamais, rien, personne in real life",
    emoji: "🚫",
    introDarija:
      "«Je ne fume plus», «je ne connais personne ici», «je n'ai rien mangé» — hadou phrases ghadi tsta3melhom kol nhar. L piège: fin kayt7attou f passé composé.",
    introEn:
      "«Je ne fume plus», «je ne connais personne ici», «je n'ai rien mangé» — sentences you'll use every day. The trap: where they go in the passé composé.",
    blocks: [
      b("1) Les 4 négations — koul wa7da w ma3naha", [
        "ne… plus = ma b9ach: Je ne fume plus. — ma b9itsh kankmi / I don't smoke anymore",
        "ne… jamais = 3emmer: Il ne vient jamais. — 3emmer ma kayji / He never comes",
        "ne… rien = walo: Je ne mange rien. — ma kanakol walo / I eat nothing",
        "ne… personne = 7ta wa7ed: Je ne connais personne ici. — ma kan3raf 7ta wa7ed hna / I don't know anyone here",
      ]),
      b("2) F passé composé — rien/jamais/plus bin auxiliaire w participe", [
        "Je n'ai rien mangé. — ma klit walo / I ate nothing (rien bin ai w mangé)",
        "Je n'ai jamais travaillé ici. — 3emmer ma khdemt hna / I never worked here",
        "Il n'a plus téléphoné. — ma b9ach kay3ayyet / He didn't call anymore",
        "Walakin personne kayji men be3d participe: Je n'ai vu personne. — ma cheft 7ta wa7ed / I saw nobody",
      ]),
      b("3) Réponses courtes — bla verbe", [
        "Tu connais quelqu'un ? — Non, personne. — la, 7ta wa7ed / No, nobody",
        "Tu veux quelque chose ? — Non, rien, merci. — la, walo, choukran / No, nothing, thanks",
        "Tu fumes encore ? — Non, plus maintenant. — la, ma b9itsh / No, not anymore",
        "F l'oral, ne kayt7ayyed bzaf: «Je fume plus», «je connais personne» — fahmha, walakin ktabha b ne.",
      ]),
    ],
    table: {
      caption: "Négations — résumé",
      rows: [
        ["ne… pas", "ma…ch (négation normale)"],
        ["ne… plus", "ma b9ach"],
        ["ne… jamais", "3emmer"],
        ["ne… rien", "walo"],
        ["ne… personne", "7ta wa7ed"],
      ],
    },
    questions: [
      q("Je ne fume ___ . (no longer)", ["jamais", "plus", "rien"], 1, "Ma b9ach = ne… plus.", "No longer = ne… plus."),
      q("Je n'ai ___ mangé. (nothing)", ["personne", "rien", "plus"], 1, "Walo = rien, w kayji bin ai w mangé.", "Nothing = rien, between ai and mangé."),
      q("Il ne vient ___ . (never)", ["rien", "plus", "jamais"], 2, "3emmer = ne… jamais.", "Never = ne… jamais."),
      q("Elle ne connaît ___ ici. (nobody)", ["rien", "personne", "jamais"], 1, "7ta wa7ed = personne.", "Nobody = personne."),
      q("Je n'ai vu ___ . (nobody, passé composé)", ["personne", "rien vu", "jamais personne"], 0, "Personne kayji men be3d participe: je n'ai vu personne.", "Personne goes after the participle: je n'ai vu personne."),
      q("Tu ne travailles plus ici ? — Non, je ne travaille ___ ici.", ["jamais", "rien", "plus"], 2, "Nafs négation: plus.", "Same negation: plus."),
    ],
    level: "A1",
  },
  {
    id: "gx-pronoms-cod-coi-deep",
    titleFr: "Le, la, lui, leur — pronoms COD/COI en vrai",
    titleDarija: "Le/la/lui/leur: tgol «cheftou, goult lih» bla ma t3awed smiya",
    titleEn: "Le, la, lui, leur — object pronouns in real life",
    emoji: "🎯",
    introDarija:
      "«Tu connais Sara ? — Oui, je la connais. Tu lui as téléphoné ?» Had pronoms sghar kaykhelliw lfrançais dyalek yban naturel. Lfar9 bin le/la w lui howa lclé.",
    introEn:
      "«Tu connais Sara ? — Oui, je la connais. Tu lui as téléphoné ?» These small pronouns make your French sound natural. The le/la vs lui difference is the key.",
    blocks: [
      b("1) COD (le/la/les) — verbe + 7aja direct, bla préposition", [
        "Tu connais Sara ? — Oui, je la connais. — ah, kan3rafha / Yes, I know her",
        "Il regarde le film. → Il le regarde. — kaytferrej fih / He's watching it",
        "Je prends les clés. → Je les prends. — ghadi nakhodhom / I'll take them",
        "Test: ila ymken tgol «quoi ? / qui ?» men be3d verbe, COD.",
      ]),
      b("2) COI (lui/leur) — verbe + à + personne", [
        "Je parle à Sara. → Je lui parle. — kanhder m3aha (liha) / I speak to her",
        "Je téléphone à mes parents. → Je leur téléphone. — kan3ayyet lihom / I call them",
        "Verbes COI: parler à, téléphoner à, donner à, écrire à, répondre à, demander à.",
        "Lui = lih wla liha (nafs lkelma). Leur = lihom.",
      ]),
      b("3) Fin kayt7attou — 9bal verbe, w f impératif men be3d", [
        "Je le vois demain. / Je vais le voir demain. — ghadi nchoufou ghadda / I'll see him tomorrow (9bal infinitif)",
        "Regarde-moi ! Écoute-le ! — chouf fiya! Sma3 lih! / Look at me! Listen to him! (impératif positif: men be3d, b tiret)",
        "Ne me regarde pas ! — ma tchoufch fiya! / Don't look at me! (impératif négatif: 9bal verbe)",
        "F passé composé: Je l'ai vu. Je lui ai téléphoné. — cheftou, 3ayyett lih / I saw him, I called him",
      ]),
    ],
    table: {
      caption: "COD vs COI",
      rows: [
        ["COD (quoi/qui)", "me, te, le, la, nous, vous, les"],
        ["COI (à qui)", "me, te, lui, nous, vous, leur"],
        ["exemple COD", "Je la connais. (Sara)"],
        ["exemple COI", "Je lui parle. (à Sara)"],
      ],
    },
    questions: [
      q("Tu connais Sara ? — Oui, je ___ connais.", ["lui", "la", "leur"], 1, "Connaître + personne direct (COD): je la connais.", "Connaître takes a direct object: je la connais."),
      q("Tu parles à Sara ? — Oui, je ___ parle.", ["la", "le", "lui"], 2, "Parler à + personne (COI): je lui parle.", "Parler à + person (indirect): je lui parle."),
      q("Il donne le livre à son frère. → Il ___ donne à son frère.", ["le", "lui", "les"], 0, "Le livre = COD masculin: il le donne.", "Le livre is a masculine direct object: il le donne."),
      q("Je téléphone à mes parents. → Je ___ téléphone.", ["les", "leur", "lui"], 1, "À mes parents (pluriel COI): je leur téléphone.", "À mes parents (plural indirect): je leur téléphone."),
      q("Regarde-___ ! (me, impératif positif)", ["me", "moi", "je"], 1, "Impératif positif: regarde-moi (moi, machi me).", "Positive imperative: regarde-moi (moi, not me)."),
      q("Ne ___ regarde pas ! (me, impératif négatif)", ["moi", "me", "je"], 1, "Impératif négatif: pronom 9bal verbe: ne me regarde pas.", "Negative imperative: pronoun before the verb: ne me regarde pas."),
    ],
    level: "A2",
  },
  {
    id: "gx-y-en-deep",
    titleFr: "Y et en — les deux pronoms magiques",
    titleDarija: "Y w en: joj kelmat sghar kay3awdou phrases kamlin",
    titleEn: "Y and en — the two magic pronouns",
    emoji: "🪄",
    introDarija:
      "«Tu vas à Paris ? — Oui, j'y vais. Tu veux du café ? — Oui, j'en veux.» Les Français kaysta3mlou y w en f koul phrase. Had lesson ghadi ykhellik tfhemhom w tsta3melhom.",
    introEn:
      "«Tu vas à Paris ? — Oui, j'y vais. Tu veux du café ? — Oui, j'en veux.» French speakers use y and en in almost every sentence. This lesson makes them yours.",
    blocks: [
      b("1) Y = à + lieu / à + 7aja (tema, liha)", [
        "Tu vas à Paris ? — Oui, j'y vais. — ah, ghadi nmchi l tema / Yes, I'm going there",
        "Il habite à Lyon ? — Oui, il y habite. — ah, saken tema / Yes, he lives there",
        "Tu penses à ton travail ? — Oui, j'y pense. — ah, kanfakker fih / Yes, I think about it",
        "Il y a = kayn: Il y a du café ? — wach kayn l9ahwa? / Is there coffee?",
      ]),
      b("2) En = de + 7aja / quantité (menha, mennou)", [
        "Tu veux du café ? — Oui, j'en veux. — ah, bghit mennou / Yes, I want some",
        "Combien de frères ? — J'en ai deux. — 3ndi joj / I have two (of them)",
        "Elle vient de Lyon ? — Oui, elle en vient. — ah, jaya men tema / Yes, she comes from there",
        "Il y a des places ? — Oui, il y en a beaucoup. — ah, kaynin bzaf / Yes, there are many",
      ]),
      b("3) Tri9a sahla bach ma tghaletch", [
        "À + lieu/7aja → y. De / du / des + 7aja → en.",
        "Je vais au marché. → J'y vais. Je reviens du marché. → J'en reviens.",
        "F impératif: Vas-y ! Prends-en ! — sir l tema! Khod mennou! / Go there! Take some!",
        "Attention: y/en ghir l les choses w les lieux, machi l les personnes (l les personnes: lui/leur).",
      ]),
    ],
    questions: [
      q("Tu vas à Paris ? — Oui, j'___ vais.", ["en", "y", "le"], 1, "À Paris (lieu) → y: j'y vais.", "À Paris (place) → y: j'y vais."),
      q("Tu veux du café ? — Oui, j'___ veux.", ["y", "en", "le"], 1, "Du café (quantité) → en: j'en veux.", "Du café (amount) → en: j'en veux."),
      q("Il y a des places ? — Oui, il y en a ___.", ["beaucoup", "de", "y"], 0, "Il y en a beaucoup = kaynin bzaf.", "Il y en a beaucoup = there are many."),
      q("Tu penses à ton travail ? — Oui, j'___ pense.", ["en", "y", "lui"], 1, "Penser à + 7aja → y: j'y pense.", "Penser à + thing → y: j'y pense."),
      q("Combien de frères as-tu ? — J'___ ai deux.", ["y", "en", "les"], 1, "Quantité (deux frères) → en: j'en ai deux.", "Quantity (two brothers) → en: j'en ai deux."),
      q("Elle vient de Lyon ? — Oui, elle ___ vient.", ["y", "en", "la"], 1, "De Lyon → en: elle en vient.", "De Lyon → en: elle en vient."),
    ],
    level: "A2",
  },
  {
    id: "gx-comparatif-superlatif-deep",
    titleFr: "Plus, moins, aussi… le meilleur (comparer en vrai)",
    titleDarija: "Plus/moins/aussi w le meilleur: t9aren bin l7wayej b thi9a",
    titleEn: "Plus, moins, aussi… le meilleur (comparing in real life)",
    emoji: "⚖️",
    introDarija:
      "«Ce travail est plus fatigant, mais il paie mieux. C'est le meilleur restaurant du quartier.» Comparer howa chnou kaykhellik tgol ra2yek — w l pièges homa meilleur w mieux.",
    introEn:
      "«Ce travail est plus fatigant, mais il paie mieux. C'est le meilleur restaurant du quartier.» Comparing lets you give your opinion — and the traps are meilleur and mieux.",
    blocks: [
      b("1) Plus / moins / aussi + adjectif + que", [
        "Paris est plus grand que Lyon. — Paris kber men Lyon / Paris is bigger than Lyon",
        "Le train est moins cher que l'avion. — train rkhas men tayyara / The train is cheaper than the plane",
        "Il est aussi grand que son frère. — howa twil bhal khouh / He's as tall as his brother",
        "M3a les noms: plus de travail, moins d'argent, autant de temps.",
      ]),
      b("2) Meilleur vs mieux — l piège lkbira", [
        "Meilleur = adjectif (m3a nom): Ce café est meilleur. — had l9ahwa hsen / This coffee is better",
        "Mieux = adverbe (m3a verbe): Elle parle mieux que moi. — katheder hsen menni / She speaks better than me",
        "Bon → meilleur (machi «plus bon»). Bien → mieux (machi «plus bien»).",
        "Pire / plus mauvais: Ce quartier est pire. — had l7ay aswa2 / This neighbourhood is worse",
      ]),
      b("3) Superlatif — le plus / le moins / le meilleur", [
        "C'est le plus beau quartier de Paris. — hada ajmal 7ay f Paris / It's the most beautiful neighbourhood in Paris",
        "C'est la moins chère des chambres. — hadi arkhas bit / It's the cheapest room",
        "C'est mon meilleur ami. — hada a7san sa7bi / He's my best friend",
        "Structure: le/la/les + plus/moins/meilleur + adjectif + de (l groupe).",
      ]),
    ],
    questions: [
      q("Paris est ___ grand que Lyon.", ["plus", "le plus", "aussi que"], 0, "Comparatif: plus + adjectif + que.", "Comparative: plus + adjective + que."),
      q("Ce café est ___ que l'autre. (better, adjectif)", ["mieux", "meilleur", "plus bon"], 1, "M3a nom/adjectif: meilleur (machi plus bon).", "With a noun/adjective: meilleur (not plus bon)."),
      q("Elle parle français ___ que moi. (better, adverbe)", ["meilleur", "mieux", "plus bien"], 1, "M3a verbe: mieux.", "With a verb: mieux."),
      q("C'est le ___ beau quartier de la ville.", ["plus", "aussi", "moins que"], 0, "Superlatif: le plus beau.", "Superlative: le plus beau."),
      q("Il est aussi grand ___ son frère.", ["de", "que", "comme que"], 1, "Aussi + adjectif + que.", "Aussi + adjective + que."),
      q("Le train est moins cher ___ l'avion.", ["de", "que", "à"], 1, "Moins + adjectif + que.", "Moins + adjective + que."),
    ],
    level: "A1",
  },
  {
    id: "gx-adverbes-frequence",
    titleFr: "Toujours, souvent, parfois, jamais",
    titleDarija: "Toujours/souvent/parfois/jamais: tgol ch7al men marra",
    titleEn: "Toujours, souvent, parfois, jamais — how often",
    emoji: "🔁",
    introDarija:
      "F entretien: «Je suis toujours à l'heure, je travaille souvent le week-end, parfois le dimanche.» Had kelmat kaybeiyenou routine dyalek — w fin kayt7attou f phrase mohim.",
    introEn:
      "In an interview: «Je suis toujours à l'heure, je travaille souvent le week-end, parfois le dimanche.» These words describe your routine — and their place in the sentence matters.",
    blocks: [
      b("1) L'échelle — men 100% l 0%", [
        "toujours (100%) = dima: Je suis toujours à l'heure. — dima kanji f lwa9t / I'm always on time",
        "souvent = bzaf dyal marrat: Je prends souvent le bus. / I often take the bus",
        "parfois / quelquefois = ba3d lmarrat: Parfois, je travaille le dimanche. / Sometimes I work on Sundays",
        "rarement = 9lil: Je sors rarement le soir. / I rarely go out at night",
        "jamais (0%) = 3emmer: Je ne suis jamais en retard. / I'm never late (ne… jamais)",
      ]),
      b("2) Fin kayt7attou — men be3d verbe conjugué", [
        "Je prends souvent le bus. — verbe + souvent + complément",
        "Elle est toujours fatiguée. — men be3d être: est toujours",
        "Parfois / d'habitude ymken ybdaw phrase: D'habitude, je me lève à 6h. — 3ادة, kanfi9 m3a 6 / Usually I get up at 6",
        "F passé composé: J'ai souvent travaillé le soir. — bin ai w travaillé / I often worked evenings",
      ]),
      b("3) Phrases dyal entretien w routine", [
        "D'habitude, j'arrive 10 minutes en avance. — 3ادة kanwssel 9bal b 10 d9aye9 / Usually I arrive 10 minutes early",
        "Je travaille généralement du lundi au vendredi. — généralement = b shakl 3am / generally",
        "De temps en temps, je fais des heures supplémentaires. — men wa9t l wa9t / from time to time",
      ]),
    ],
    table: {
      caption: "Fréquence — de toujours à jamais",
      rows: [
        ["toujours", "dima (100%)"],
        ["souvent", "bzaf dyal marrat"],
        ["parfois", "ba3d lmarrat"],
        ["rarement", "9lil"],
        ["jamais", "3emmer (0%)"],
      ],
    },
    questions: [
      q("Je prends ___ le bus le matin. (often)", ["souvent", "jamais que", "toujours que"], 0, "Souvent men be3d verbe: je prends souvent le bus.", "Souvent goes after the verb: je prends souvent le bus."),
      q("Il ne mange ___ de viande. (never)", ["toujours", "jamais", "souvent"], 1, "3emmer = ne… jamais.", "Never = ne… jamais."),
      q("« D'habitude » veut dire…", ["usually", "never", "yesterday"], 0, "D'habitude = 3ادة / usually.", "D'habitude = usually."),
      q("Parfois, je travaille le dimanche. « Parfois » = …", ["always", "sometimes", "rarely"], 1, "Parfois = ba3d lmarrat / sometimes.", "Parfois = sometimes."),
      q("« Rarement » veut dire…", ["often", "always", "rarely"], 2, "Rarement = 9lil / rarely.", "Rarement = rarely."),
      q("Elle est ___ en retard. (often, après être)", ["souvent", "souvent est", "est souvent que"], 0, "Men be3d être: elle est souvent en retard.", "After être: elle est souvent en retard."),
    ],
    level: "A1",
  },
  {
    id: "gx-prepositions-lieu",
    titleFr: "À, en, chez, dans, sur… (prépositions de lieu en vrai)",
    titleDarija: "À/en/chez/dans/sur: tgol fin kayn w fin ghadi bla ghalat",
    titleEn: "À, en, chez, dans, sur — place prepositions in real life",
    emoji: "📍",
    introDarija:
      "«J'habite à Paris, en France, chez mon frère. Je vais au travail, à la banque, chez le médecin.» Had prépositions sghar homa li kaykhelliw phrase tban s7i7a wla ghalta.",
    introEn:
      "«J'habite à Paris, en France, chez mon frère. Je vais au travail, à la banque, chez le médecin.» These small prepositions decide whether a sentence sounds right or wrong.",
    blocks: [
      b("1) À + ville, en + pays féminin, au + pays masculin", [
        "J'habite à Paris. Je vais à Lyon. — saken f Paris / I live in Paris (ville = à)",
        "Elle habite en France, en Espagne. — pays féminin = en / She lives in France",
        "Il habite au Maroc, au Canada. — pays masculin = au / He lives in Morocco",
        "Aux États-Unis (pluriel = aux). À + le = au, à + les = aux.",
      ]),
      b("2) Chez + personne, dans + intérieur, sur/sous", [
        "Je vais chez le médecin, chez mon frère. — ghadi 3nd tbib / I'm going to the doctor's (chez + personne)",
        "Les clés sont dans mon sac. — swarat f sac dyali / The keys are in my bag",
        "Le livre est sur la table, le chat est sous le lit. — lktab 3la tabla, l9ett ta7t srir / The book is on the table, the cat under the bed",
        "Devant la gare, derrière l'hôtel, à côté de la banque, en face du marché.",
      ]),
      b("3) Aller à / venir de — les lieux dyal kol nhar", [
        "Je vais au travail, au marché, au restaurant. — au + masculin",
        "Je vais à la banque, à la gare, à l'école. — à la + féminin, à l' + voyelle",
        "Je viens du travail, de la banque, de l'école. — venir de + lieu",
        "Je rentre à la maison. — ghadi nrja3 l dar / I'm going home (à la maison, machi en maison)",
      ]),
    ],
    questions: [
      q("J'habite ___ Paris.", ["en", "à", "au"], 1, "Ville = à: à Paris.", "City = à: à Paris."),
      q("Elle va ___ France.", ["à", "au", "en"], 2, "Pays féminin = en: en France.", "Feminine country = en: en France."),
      q("Je vais ___ le médecin.", ["chez", "dans", "sur"], 0, "Chez + personne: chez le médecin.", "Chez + person: chez le médecin."),
      q("Le livre est ___ la table. (on)", ["sous", "sur", "chez"], 1, "3la = sur.", "On = sur."),
      q("Le chat est ___ le lit. (under)", ["sur", "dans", "sous"], 2, "Ta7t = sous.", "Under = sous."),
      q("Il habite ___ Maroc.", ["en", "à", "au"], 2, "Pays masculin = au: au Maroc.", "Masculine country = au: au Maroc."),
    ],
    level: "A1",
  },
  {
    id: "gx-pendant-en-pour",
    titleFr: "Pendant, en, pour — parler de la durée",
    titleDarija: "Pendant/en/pour: tgol ch7al dyal lwa9t bla ma tghalet",
    titleEn: "Pendant, en, pour — talking about duration",
    emoji: "⏳",
    introDarija:
      "«J'ai travaillé pendant deux ans, j'ai appris le français en six mois, je pars pour une semaine.» Tlata dyal kelmat l durée — koul wa7da 3ndha wa9tha.",
    introEn:
      "«J'ai travaillé pendant deux ans, j'ai appris le français en six mois, je pars pour une semaine.» Three words for duration — each has its moment.",
    blocks: [
      b("1) Pendant = durée kamla (ch7al b9at l7aja)", [
        "J'ai travaillé pendant deux ans dans un restaurant. — khdemt joj snin / I worked for two years",
        "Pendant le repas, on parle français. — wa9t lmakla, kanhdro français / During the meal, we speak French",
        "Il a plu pendant toute la journée. — chta nhar kamel / It rained all day",
      ]),
      b("2) En = lwa9t li khda bach sala (résultat)", [
        "J'ai appris le français en six mois. — t3allemt français f 6 chhour (w salit) / I learned French in six months",
        "Je finis ce travail en une heure. — ghadi nsali had lkhedma f sa3a / I'll finish this work in an hour",
        "Astuce: ila kayn résultat f lakher (salit, wssalt), sta3mel en.",
      ]),
      b("3) Pour = durée mprograma l mosta9bal", [
        "Je pars pour une semaine. — ghadi nsafar simana / I'm leaving for a week",
        "Il est à Paris pour trois mois. — howa f Paris l 3 chhour / He's in Paris for three months",
        "Merci pour ton aide ! — choukran 3la lmosa3ada / Thanks for your help! (pour + raison)",
        "C'est pour toi. — hada lik / It's for you",
      ]),
    ],
    table: {
      caption: "Pendant / en / pour",
      rows: [
        ["pendant", "durée kamla: pendant deux ans"],
        ["en", "wa9t bach sala: en six mois"],
        ["pour", "durée mprograma: pour une semaine"],
      ],
    },
    questions: [
      q("J'ai travaillé ___ deux ans dans cet hôtel.", ["en", "pendant", "pour que"], 1, "Durée kamla f passé: pendant deux ans.", "Full duration in the past: pendant deux ans."),
      q("Je finis ce travail ___ une heure. (time needed)", ["pendant", "en", "depuis"], 1, "Lwa9t li ghadi yakhod bach nsali: en une heure.", "Time needed to finish: en une heure."),
      q("Je pars ___ une semaine. (planned duration)", ["pour", "en que", "pendant que"], 0, "Durée mprograma: pour une semaine.", "Planned duration: pour une semaine."),
      q("___ le repas, on parle français. (during)", ["En", "Pendant", "Pour"], 1, "Wa9t lmakla: pendant le repas.", "During the meal: pendant le repas."),
      q("Il a appris le français ___ six mois. (and finished)", ["pendant que", "en", "pour"], 1, "Résultat sala: en six mois.", "Finished result: en six mois."),
      q("Merci ___ ton aide !", ["pendant", "en", "pour"], 2, "Merci pour + 7aja.", "Merci pour + thing."),
    ],
    level: "A2",
  },
  {
    id: "gx-conditionnel-politesse-deep",
    titleFr: "Je voudrais, pourriez-vous… (politesse en vrai)",
    titleDarija: "Je voudrais w pourriez-vous: tlab ay 7aja b politesse",
    titleEn: "Je voudrais, pourriez-vous… politeness in real life",
    emoji: "🙏",
    introDarija:
      "«Je veux un café» kayban 9ase7. «Je voudrais un café, s'il vous plaît» kayban poli w professionnel. Had lesson ghadi y3tik les phrases dyal politesse li ghadi tsta3melhom f banque, restaurant w entretien.",
    introEn:
      "«Je veux un café» sounds harsh. «Je voudrais un café, s'il vous plaît» sounds polite and professional. This lesson gives you the politeness phrases for the bank, restaurant and interview.",
    blocks: [
      b("1) Je voudrais / j'aimerais — tlab b politesse", [
        "Je voudrais un café, s'il vous plaît. — bghit 9ahwa, 3afak / I'd like a coffee, please",
        "J'aimerais prendre rendez-vous. — bghit nakhod rendez-vous / I'd like to make an appointment",
        "Je voudrais des informations sur le poste. — bghit ma3loumat 3la poste / I'd like information about the job",
      ]),
      b("2) Pourriez-vous / auriez-vous — tsawwel b politesse", [
        "Pourriez-vous m'aider, s'il vous plaît ? — ymken t3awenni, 3afak? / Could you help me, please?",
        "Auriez-vous un moment ? — 3ndek chwiya dyal lwa9t? / Would you have a moment?",
        "Serait-il possible de changer l'horaire ? — wach ymken nbeddel l'horaire? / Would it be possible to change the schedule?",
      ]),
      b("3) Il faudrait / on pourrait — conseil w suggestion b douceur", [
        "Il faudrait arriver à l'heure. — khass nwsslo f lwa9t / We should arrive on time",
        "On pourrait aller au marché demain. — ymken nmchiw l souk ghadda / We could go to the market tomorrow",
        "Tu devrais te reposer. — khassek trta7 / You should rest (devoir au conditionnel = conseil doux)",
        "Formule: infinitif + -ais/-ait/-iez (je voudrais, vous pourriez) — nafs terminaisons dyal imparfait.",
      ]),
    ],
    table: {
      caption: "Politesse — les phrases clés",
      rows: [
        ["je voudrais…", "bghit… (poli)"],
        ["pourriez-vous… ?", "ymken lik… ? (poli)"],
        ["j'aimerais…", "bghit… (doux)"],
        ["il faudrait…", "khass… (conseil doux)"],
        ["on pourrait…", "ymken ndirou… (suggestion)"],
      ],
    },
    questions: [
      q("Je ___ un café, s'il vous plaît. (polite)", ["veux", "voudrais", "vouloir"], 1, "Politesse: je voudrais (machi je veux).", "Polite: je voudrais (not je veux)."),
      q("___-vous m'aider, s'il vous plaît ?", ["Pourriez", "Pouvoir", "Peut"], 0, "Pourriez-vous = ymken lik (poli).", "Pourriez-vous = could you (polite)."),
      q("Il ___ arriver à l'heure. (should, soft advice)", ["faudrait", "falloir", "faut que je"], 0, "Il faudrait = khass (b douceur).", "Il faudrait = should (soft)."),
      q("Tu ___ venir demain ? (could you)", ["pourrais", "pouvoir", "peut"], 0, "Tu pourrais = ymken lik tji.", "Tu pourrais = could you come."),
      q("J'___ besoin d'un renseignement. (polite)", ["ai", "aurais", "avoir"], 1, "J'aurais besoin = bghit (poli, f administration).", "J'aurais besoin = I would need (polite)."),
      q("On ___ aller au marché ? (suggestion)", ["pourrait", "pouvoir", "peut que"], 0, "On pourrait = suggestion douce.", "On pourrait = a soft suggestion."),
    ],
    level: "A2",
  },
  {
    id: "gx-si-present",
    titleFr: "Si + présent : les conditions du quotidien",
    titleDarija: "Si + présent: «ila jiti, ghadi nkoun ferhan» b lfrançais",
    titleEn: "Si + present: everyday conditions",
    emoji: "🔀",
    introDarija:
      "«Si tu viens, je serai content. S'il pleut, prends un parapluie.» Si kay3ni «ila» — w l9a3ida sahla: si + présent, men be3d futur wla impératif. Jamais futur men be3d si!",
    introEn:
      "«Si tu viens, je serai content. S'il pleut, prends un parapluie.» Si means “if” — and the rule is easy: si + present, then future or imperative. Never future after si!",
    blocks: [
      b("1) Si + présent → futur simple (résultat)", [
        "Si tu viens demain, je serai content. — ila jiti ghadda, ghadi nkoun ferhan / If you come tomorrow, I'll be happy",
        "Si tu travailles bien, tu auras un CDI. — ila khdemti mzyan, ghadi yakhod CDI / If you work well, you'll get a permanent contract",
        "S'il fait beau, on ira au parc. — ila kan ljo zwin, ghadi nmchiw l parc / If the weather is nice, we'll go to the park",
        "Attention: si + il = s'il (élision). Jamais «si tu viendras».",
      ]),
      b("2) Si + présent → impératif (conseil / ordre doux)", [
        "S'il pleut, prends un parapluie. — ila kanet chta, khod parapluie / If it rains, take an umbrella",
        "Si tu es fatigué, repose-toi. — ila kounti 3ayyan, rta7 / If you're tired, rest",
        "Si vous avez des questions, appelez-moi. — ila 3ndekom as2ila, 3ayytou liya / If you have questions, call me",
      ]),
      b("3) Si + présent → présent (vérité / habitude)", [
        "Si je suis fatigué, je dors tôt. — ila kount 3ayyan, kann3es bekri / If I'm tired, I sleep early",
        "Si tu chauffes l'eau, elle bout. — ila skhenti lma, kayghli / If you heat water, it boils",
        "F l'oral: «Si tu veux, on peut partir maintenant.» — ila bghiti, ymken nmchiw daba / If you want, we can leave now",
      ]),
    ],
    questions: [
      q("Si tu viens, je ___ content.", ["serai", "suis hier", "être"], 0, "Si + présent → futur: je serai content.", "Si + present → future: je serai content."),
      q("S'il pleut, ___ un parapluie.", ["prends", "prendras que", "prendre"], 0, "Si + présent → impératif: prends.", "Si + present → imperative: prends."),
      q("S'il ___ beau, on sort.", ["fera", "fait", "faire"], 1, "Men be3d si, présent: s'il fait beau (jamais futur).", "After si, present tense: s'il fait beau (never future)."),
      q("Si tu as le temps, tu ___ m'aider ?", ["pourras", "pouvoir", "peux hier"], 0, "Si + présent → futur: tu pourras.", "Si + present → future: tu pourras."),
      q("Si je ___ fatigué, je dors tôt.", ["serai", "suis", "être"], 1, "Men be3d si, présent: si je suis fatigué.", "After si, present: si je suis fatigué."),
      q("Si vous voulez, ___-moi.", ["appelez", "appellerez que", "appeler"], 0, "Si + présent → impératif: appelez-moi.", "Si + present → imperative: appelez-moi."),
    ],
    level: "A2",
  },
  {
    id: "gx-connecteurs-base",
    titleFr: "Parce que, mais, donc, alors, ensuite",
    titleDarija: "Parce que/mais/donc/alors: trbet l'afkar dyalek bhal les Français",
    titleEn: "Parce que, mais, donc, alors, ensuite — linking ideas",
    emoji: "🔗",
    introDarija:
      "Phrases sghar bo7dhom kaybanou bhal robot. «Je suis fatigué, mais je continue parce que j'ai besoin d'argent. Donc je travaille.» Had connecteurs homa li kaykhelliw lhedra dyalek tban tabi3iya.",
    introEn:
      "Short sentences alone sound like a robot. «Je suis fatigué, mais je continue parce que j'ai besoin d'argent. Donc je travaille.» These connectors make your speech sound natural.",
    blocks: [
      b("1) Parce que (raison) w mais (opposition)", [
        "Je reste à la maison parce que je suis malade. — b9it f dar hit mrid / I stay home because I'm sick",
        "Je suis fatigué, mais je continue. — ana 3ayyan, walakin kankemmel / I'm tired, but I continue",
        "C'est cher, mais c'est de bonne qualité. — ghali, walakin qualité mzyana / It's expensive, but good quality",
        "Pourquoi ? → Parce que… (jawab dima b parce que)",
      ]),
      b("2) Donc / alors (résultat) w et / ou", [
        "Il pleut, donc je prends le bus. — chta, donc ghadi nakhod bus / It's raining, so I take the bus",
        "Il travaille beaucoup. Alors, il est fatigué. — kaykhadem bzaf, donc 3ayyan / He works a lot, so he's tired",
        "Tu veux du thé ou du café ? — bghiti atay wla 9ahwa? / Tea or coffee?",
        "Je parle français et arabe. — kanhder français w 3arabiya / I speak French and Arabic",
      ]),
      b("3) D'abord, ensuite, enfin — trteb l'histoire", [
        "D'abord, je me lève. Ensuite, je prends le bus. Enfin, j'arrive au travail.",
        "— lawel kanfi9, men be3d kanakhod bus, f lakher kanwssel l khedma / First I get up, then I take the bus, finally I arrive at work",
        "Hadou mohimmin f entretien: «D'abord j'ai travaillé…, ensuite j'ai appris…»",
        "Puis = ensuite (f l'oral bzaf): Je mange, puis je pars. — kanakol, men be3d kanmchi / I eat, then I leave",
      ]),
    ],
    questions: [
      q("Je suis fatigué, ___ je continue.", ["mais", "parce que", "donc que"], 0, "Opposition = mais (walakin).", "Contrast = mais (but)."),
      q("Il pleut, ___ je prends le bus.", ["mais", "donc", "parce que"], 1, "Résultat = donc.", "Result = donc (so)."),
      q("Je reste à la maison ___ je suis malade.", ["mais", "parce que", "ou"], 1, "Raison = parce que (hit).", "Reason = parce que (because)."),
      q("Tu veux du thé ___ du café ?", ["et que", "ou", "mais"], 1, "Choix = ou (wla).", "Choice = ou (or)."),
      q("D'abord je mange, ___ je pars.", ["ensuite", "parce que", "mais"], 0, "Ordre: d'abord… ensuite…", "Order: d'abord… ensuite… (first… then…)."),
      q("Il travaille beaucoup. ___, il est fatigué.", ["Mais", "Alors", "Ou"], 1, "Résultat = alors/donc.", "Result = alors (so)."),
    ],
    level: "A1",
  },
  {
    id: "gx-qui-que-ou",
    titleFr: "Qui, que, où — les phrases relatives du quotidien",
    titleDarija: "Qui/que/où: tgol «lrajol li kaykhadem hna» b lfrançais",
    titleEn: "Qui, que, où — everyday relative clauses",
    emoji: "🧩",
    introDarija:
      "«C'est l'homme qui travaille ici, le livre que je lis, la ville où j'habite.» Qui/que/où kaykhelliwk twassef ay 7aja bla phrases sghar m9at3in.",
    introEn:
      "«C'est l'homme qui travaille ici, le livre que je lis, la ville où j'habite.» Qui/que/où let you describe anything without choppy short sentences.",
    blocks: [
      b("1) Qui = sujet (li kaydir l'action)", [
        "C'est l'homme qui travaille ici. — hada lrajol li kaykhadem hna / This is the man who works here",
        "La femme qui parle est ma mère. — lmra li katheder hiya ommi / The woman speaking is my mother",
        "Test: men be3d qui kayji verbe direct (qui + verbe).",
      ]),
      b("2) Que = objet (li kanchoufou / kan9rawh)", [
        "C'est le livre que je lis. — hada lktab li kan9ra / This is the book I'm reading",
        "Le film que tu aimes est à la télé. — lfilm li kat7ebb f télé / The film you like is on TV",
        "Test: men be3d que kayji sujet + verbe (que je lis, que tu aimes). Que + voyelle = qu': le livre qu'il lit.",
      ]),
      b("3) Où = lieu wla wa9t", [
        "C'est la ville où j'habite. — hadi lmdina fin saken / This is the city where I live",
        "Le restaurant où je travaille est près de la gare. — restaurant fin kankhadem 9rib l gare / The restaurant where I work is near the station",
        "Le jour où je suis arrivé, il pleuvait. — nhar li wssalt, kanet chta / The day I arrived, it was raining",
      ]),
    ],
    table: {
      caption: "Qui / que / où",
      rows: [
        ["qui + verbe", "l'homme qui travaille"],
        ["que + sujet + verbe", "le livre que je lis"],
        ["où (lieu/temps)", "la ville où j'habite"],
      ],
    },
    questions: [
      q("C'est l'homme ___ travaille ici.", ["que", "qui", "où"], 1, "Sujet + verbe: qui travaille.", "Subject + verb: qui travaille."),
      q("C'est le livre ___ je lis.", ["qui", "que", "où"], 1, "Objet + sujet + verbe: que je lis.", "Object + subject + verb: que je lis."),
      q("C'est la ville ___ j'habite.", ["qui", "que", "où"], 2, "Lieu: où j'habite.", "Place: où j'habite."),
      q("La femme ___ parle est ma mère.", ["que", "qui", "où"], 1, "Sujet: qui parle.", "Subject: qui parle."),
      q("Le film ___ tu aimes est à la télé.", ["qui", "que", "où"], 1, "Objet: que tu aimes.", "Object: que tu aimes."),
      q("Le jour ___ je suis arrivé, il pleuvait.", ["qui", "que", "où"], 2, "Wa9t (jour): où je suis arrivé.", "Time (day): où je suis arrivé."),
    ],
    level: "A2",
  },
  {
    id: "gx-tout-tous",
    titleFr: "Tout, toute, tous, toutes",
    titleDarija: "Tout/toute/tous/toutes: tgol «kolchi» b tari9a s7i7a",
    titleEn: "Tout, toute, tous, toutes — saying “all / everything”",
    emoji: "🌍",
    introDarija:
      "«Tous les jours, toute la journée, tout le monde, il a tout mangé.» Tout kaytbeddel 3la hsab lkelma — w «tous» kaytnata9 «touss» mli bo7dou.",
    introEn:
      "«Tous les jours, toute la journée, tout le monde, il a tout mangé.» Tout changes with the noun — and «tous» is pronounced “tooss” when it stands alone.",
    blocks: [
      b("1) Tout / toute / tous / toutes + nom", [
        "tout le monde (masculin singulier) = kolchi dyal nnass / everybody",
        "toute la journée (féminin singulier) = nhar kamel / all day",
        "tous les jours (masculin pluriel) = kol nhar / every day",
        "toutes les femmes (féminin pluriel) = ga3 l3yalat / all the women",
      ]),
      b("2) Tout bo7dou = kolchi (everything)", [
        "Il a tout mangé. — kla kolchi / He ate everything",
        "Tout est prêt. — kolchi wajed / Everything is ready",
        "Merci pour tout ! — choukran 3la kolchi / Thanks for everything!",
        "Ils sont tous là. — homa kamlin hna / They're all here (tous kaytnata9 «touss» hna)",
      ]),
      b("3) Phrases dyal kol nhar", [
        "Je travaille tous les jours sauf le dimanche. — kankhadem kol nhar illa l7ad / I work every day except Sunday",
        "Toute la famille est à Paris. — l3a2ila kamla f Paris / The whole family is in Paris",
        "C'est tout ? — wach hada howa kolchi? (f magasin) / Is that all?",
      ]),
    ],
    table: {
      caption: "Tout — les 4 formes",
      rows: [
        ["masculin singulier", "tout le monde"],
        ["féminin singulier", "toute la journée"],
        ["masculin pluriel", "tous les jours"],
        ["féminin pluriel", "toutes les femmes"],
      ],
    },
    questions: [
      q("___ les jours, je prends le bus. (all, masculine plural)", ["Tout", "Tous", "Toute"], 1, "Jours masculin pluriel: tous les jours.", "Jours is masculine plural: tous les jours."),
      q("___ la journée, il a plu. (all, feminine singular)", ["Tout", "Tous", "Toute"], 2, "Journée féminin singulier: toute la journée.", "Journée is feminine singular: toute la journée."),
      q("___ le monde est là.", ["Tout", "Tous", "Toutes"], 0, "Tout le monde = kolchi dyal nnass.", "Tout le monde = everybody."),
      q("___ les femmes de l'équipe sont là.", ["Tous", "Tout", "Toutes"], 2, "Femmes féminin pluriel: toutes les femmes.", "Femmes is feminine plural: toutes les femmes."),
      q("« Il a tout mangé » veut dire…", ["He ate everything", "He ate nothing", "He ate a little"], 0, "Tout bo7dou = kolchi / everything.", "Tout alone = everything."),
      q("___ est prêt. (everything)", ["Tous", "Tout", "Toute"], 1, "Kolchi = tout: tout est prêt.", "Everything = tout: tout est prêt."),
    ],
    level: "A1",
  },
  {
    id: "gx-meme-aussi",
    titleFr: "Moi aussi, moi non plus, le même",
    titleDarija: "Moi aussi w le même: twafe9 m3a nnass b tari9a tabi3iya",
    titleEn: "Moi aussi, moi non plus, le même — agreeing naturally",
    emoji: "🤝",
    introDarija:
      "«Je suis fatigué. — Moi aussi ! Je ne fume pas. — Moi non plus.» Had réponses sghar kaykhelliw conversation temchi — w «le même» kay3ni «nafs».",
    introEn:
      "«Je suis fatigué. — Moi aussi ! Je ne fume pas. — Moi non plus.» These short replies keep a conversation flowing — and «le même» means “the same”.",
    blocks: [
      b("1) Moi aussi / moi non plus — twafe9", [
        "Je suis fatigué. — Moi aussi ! — ana tani 3ayyan / Me too!",
        "Je ne fume pas. — Moi non plus. — ana tani ma kankmich / Me neither (phrase négative → non plus)",
        "Lui aussi parle français. — howa tani kayheder français / He also speaks French",
        "Nous aussi, on vient demain. — 7na tani ghadi njiw ghadda / We're coming tomorrow too",
      ]),
      b("2) Le même / la même / les mêmes — nafs", [
        "C'est le même prix. — nafs taman / It's the same price",
        "Nous avons la même idée. — 3ndna nafs lfikra / We have the same idea",
        "Ils portent les mêmes chaussures. — labsin nafs ssabbat / They wear the same shoes",
        "En même temps = f nafs lwa9t / at the same time",
      ]),
      b("3) Même = 7ta (even) — tzid 9ouwa l phrase", [
        "Elle travaille même le dimanche. — katkhadem 7ta l7ad / She even works on Sundays",
        "Même les enfants comprennent. — 7ta drari kayfehmou / Even the children understand",
        "Quand même ! — phrase dyal ta3ajjob: «C'est cher quand même !» = ghali bzaf b sah / That's really expensive though!",
      ]),
    ],
    questions: [
      q("Je suis fatigué. — Moi ___ !", ["aussi", "non plus", "même que"], 0, "Phrase positive → moi aussi.", "Positive sentence → moi aussi (me too)."),
      q("Je ne fume pas. — Moi non ___.", ["aussi", "plus", "même"], 1, "Phrase négative → moi non plus.", "Negative sentence → moi non plus (me neither)."),
      q("C'est le ___ prix. (the same)", ["aussi", "même", "plus"], 1, "Nafs = le même.", "The same = le même."),
      q("Elle travaille ___ le dimanche. (even)", ["aussi que", "même", "non plus"], 1, "7ta = même: même le dimanche.", "Even = même: même le dimanche."),
      q("Lui aussi ___ français.", ["parles", "parle", "parlent"], 1, "Lui = il: il parle.", "Lui = il: il parle."),
      q("Nous avons la ___ idée.", ["même", "aussi", "plus"], 0, "Idée féminin: la même idée.", "Idée is feminine: la même idée."),
    ],
    level: "A1",
  },
  {
    id: "gx-quantite",
    titleFr: "Beaucoup de, un peu de, assez de, trop de",
    titleDarija: "Beaucoup de/un peu de/assez de: tgol ch7al kayn b de dima",
    titleEn: "Beaucoup de, un peu de, assez de, trop de — quantities",
    emoji: "📏",
    introDarija:
      "«Beaucoup de travail, un peu de sucre, pas assez de temps, trop de bruit.» L9a3ida dahabiya: quantité + de, jamais du/des men be3dha.",
    introEn:
      "«Beaucoup de travail, un peu de sucre, pas assez de temps, trop de bruit.» The golden rule: quantity + de, never du/des after it.",
    blocks: [
      b("1) Quantité + de (d' 9bal voyelle) — dima", [
        "beaucoup de travail = bzaf dyal lkhedma / a lot of work",
        "un peu de sucre = chwiya dyal sokkar / a little sugar",
        "assez de temps = wa9t kafi / enough time",
        "trop de bruit = sda3 bzaf / too much noise",
        "combien d'enfants ? = ch7al dyal drari? / how many children?",
      ]),
      b("2) Les erreurs li kayt3awdou", [
        "✗ beaucoup du travail → ✓ beaucoup de travail",
        "✗ un peu du sucre → ✓ un peu de sucre",
        "✗ pas de l'argent → ✓ pas d'argent (négation + de/d')",
        "Astuce: ila chefiti quantité, lkelma li men be3dha hiya de, point.",
      ]),
      b("3) Phrases dyal lkhedma w l7ayat", [
        "Il y a beaucoup de clients aujourd'hui. — kaynin clients bzaf lyoum / There are many customers today",
        "Je n'ai pas assez d'argent ce mois-ci. — ma 3ndich flouss kafya had chhar / I don't have enough money this month",
        "Un peu de patience, s'il vous plaît. — chwiya dyal saber, 3afak / A little patience, please",
        "Trop de travail, pas assez de repos. — khedma bzaf, ra7a 9lila / Too much work, not enough rest",
      ]),
    ],
    questions: [
      q("Il y a beaucoup ___ travail.", ["du", "de", "des"], 1, "Beaucoup + de dima.", "Beaucoup + de, always."),
      q("Un peu ___ sucre, s'il vous plaît.", ["du", "de", "le"], 1, "Un peu + de.", "Un peu + de."),
      q("Je n'ai pas assez ___ temps.", ["du", "de", "des"], 1, "Assez + de.", "Assez + de."),
      q("Il y a trop ___ bruit ici.", ["de", "du", "le"], 0, "Trop + de.", "Trop + de."),
      q("Combien ___ enfants avez-vous ?", ["de les", "d'", "des"], 1, "Combien d' + voyelle: combien d'enfants.", "Combien d' before a vowel: combien d'enfants."),
      q("Je n'ai pas ___ argent.", ["du", "de l'", "d'"], 2, "Négation + d': pas d'argent.", "Negation + d': pas d'argent."),
    ],
    level: "A1",
  },
  {
    id: "gx-imperatif-negatif",
    titleFr: "Ne fume pas ! — l'impératif négatif",
    titleDarija: "Ne… pas + impératif: tgol «ma tdirch» b tari9a s7i7a",
    titleEn: "Ne fume pas ! — the negative imperative",
    emoji: "⛔",
    introDarija:
      "«Ne fume pas ici, ne me regarde pas, ne vous inquiétez pas.» F travail wla m3a drari, ghadi tsta3mel had phrases — w l pronom kayrja3 9bal verbe f négation.",
    introEn:
      "«Ne fume pas ici, ne me regarde pas, ne vous inquiétez pas.» At work or with kids you'll use these — and the pronoun moves back before the verb in the negative.",
    blocks: [
      b("1) Ne + impératif + pas", [
        "Ne fume pas ici ! — ma tkmich hna / Don't smoke here!",
        "Ne faites pas de bruit ! — ma tdi rouch sda3 / Don't make noise! (vous)",
        "N'aie pas peur ! — ma tkhafch / Don't be afraid! (avoir: aie / ayez)",
        "Ne sois pas en retard ! — ma tjiich m3attal / Don't be late! (être: sois / soyez)",
      ]),
      b("2) M3a pronom — kayrja3 9bal verbe", [
        "Regarde-moi ! → Ne me regarde pas ! — ma tchoufch fiya / Don't look at me!",
        "Prends-le ! → Ne le prends pas ! — ma takhodouch / Don't take it!",
        "Levez-vous ! → Ne vous levez pas ! — ma tnoudouch / Don't get up!",
        "Astuce: positif = pronom men be3d (moi, le). Négatif = pronom 9bal (me, le).",
      ]),
      b("3) Phrases polies dyal kol nhar", [
        "Ne vous inquiétez pas, tout va bien. — ma t9al9ouch, kolchi mzyan / Don't worry, everything is fine",
        "N'hésitez pas à me contacter. — ma traddedch ttasel biya (phrase dyal CV/email) / Don't hesitate to contact me",
        "Ne t'en fais pas. — ma tkhafch, ghadi ykoun khir / Don't worry about it (oral, m3a shab)",
      ]),
    ],
    questions: [
      q("___ pas ici ! (Ne fume)", ["Ne fume", "Fume ne", "Ne fumes"], 0, "Ne + impératif (fume) + pas.", "Ne + imperative (fume) + pas."),
      q("Ne ___ regarde pas ! (me)", ["moi", "me", "je"], 1, "Négatif: pronom 9bal verbe: ne me regarde pas.", "Negative: pronoun before the verb: ne me regarde pas."),
      q("Ne vous ___ pas, tout va bien. (inquiétez)", ["inquiétez", "inquiéter", "inquiète"], 0, "Vous + impératif: ne vous inquiétez pas.", "Vous imperative: ne vous inquiétez pas."),
      q("___ pas de bruit ! (Ne faites, vous)", ["Ne faites", "Ne fait", "Faites ne"], 0, "Vous: ne faites pas de bruit.", "Vous form: ne faites pas de bruit."),
      q("Ne le ___ pas ! (prends, tu)", ["prendre", "prends", "prenez"], 1, "Tu impératif: ne le prends pas.", "Tu imperative: ne le prends pas."),
      q("N'___ pas peur ! (tu)", ["ayez", "avoir", "aie"], 2, "Avoir impératif tu: aie. N'aie pas peur !", "Avoir imperative (tu): aie. N'aie pas peur !"),
    ],
    level: "A1",
  },
  {
    id: "gx-pronominaux-passe",
    titleFr: "Je me suis levé — verbes pronominaux au passé",
    titleDarija: "Je me suis levé: routine dyalek f passé composé",
    titleEn: "Je me suis levé — reflexive verbs in the past",
    emoji: "🌅",
    introDarija:
      "«Hier, je me suis levé à 6h, je me suis préparé, je me suis dépêché.» Bach traconter nharek, khassek had verbes f passé — w dima m3a être.",
    introEn:
      "«Hier, je me suis levé à 6h, je me suis préparé, je me suis dépêché.» To tell your day, you need these verbs in the past — always with être.",
    blocks: [
      b("1) Dima être + participe (accord m3a sujet)", [
        "Je me suis levé à 6h. — fa9t m3a 6 / I got up at 6 (mra: je me suis levée)",
        "Elle s'est couchée tôt. — n3sat bekri / She went to bed early (couchée b e)",
        "Nous nous sommes lavés. — ghselna / We washed (lavés b s)",
        "Ils se sont réveillés tard. — fa9ou m3attlin / They woke up late",
      ]),
      b("2) Négation — ne… pas 7awl auxiliaire", [
        "Je ne me suis pas dépêché. — ma tzrebtch / I didn't hurry",
        "Elle ne s'est pas levée tôt. — ma fa9atch bekri / She didn't get up early",
        "Structure: ne + pronom + être + pas + participe.",
      ]),
      b("3) L piège: m3a COD men be3d, ma kaynch accord", [
        "Je me suis lavé les mains. — ghselt yeddi / I washed my hands (lavé bla e/s, hit les mains men be3d)",
        "Elle s'est brossé les dents. — ghslet snanha / She brushed her teeth",
        "Walakin: Elle s'est lavée. — ghslet (rasha) / She washed (herself) — accord hit ma kaynch COD men be3d.",
      ]),
      b("4) Raconter nharek — modèle", [
        "Hier, je me suis réveillé à 5h30, je me suis levé, je me suis préparé vite et je suis parti au travail.",
        "— lbareh fa9t m3a 5:30, nodt, wjedt rassi b zerba w mchit l khedma / Yesterday I woke up at 5:30, got up, got ready quickly and left for work",
        "Le soir, je me suis reposé et je me suis couché tôt. — f l3chiya rta7t w n3est bekri / In the evening I rested and went to bed early",
      ]),
    ],
    questions: [
      q("Je me ___ levé à 6h.", ["ai", "suis", "est"], 1, "Pronominal f passé = être: je me suis levé.", "Reflexive in the past = être: je me suis levé."),
      q("Elle s'est ___ tôt. (couchée)", ["couché", "couchée", "couchés"], 1, "Elle féminin: accord couchée.", "Elle is feminine: couchée."),
      q("Nous nous sommes ___. (lavés)", ["lavé", "lavée", "lavés"], 2, "Nous pluriel: lavés.", "Nous is plural: lavés."),
      q("Ils se sont ___ tard. (réveillés)", ["réveillé", "réveillée", "réveillés"], 2, "Ils masculin pluriel: réveillés.", "Ils masculine plural: réveillés."),
      q("Je ne me suis pas ___. (dépêché)", ["dépêché", "dépêcher", "dépêchés"], 0, "Participe: dépêché.", "Participle: dépêché."),
      q("Tu t'es ___ les mains ? (lavé)", ["lavée", "lavé", "lavés"], 1, "COD men be3d (les mains): ma kaynch accord, lavé.", "Object after (les mains): no agreement, lavé."),
    ],
    level: "A2",
  },
];

/**
 * Groups ALL grammar lessons (42 existing + 20 extra = 62) into 8 categories.
 * Every lesson id appears in exactly one category (enforced by tests).
 */
export const grammarCategories: {
  id: string;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  lessonIds: string[];
}[] = [
  {
    id: "temps",
    titleFr: "Les temps (passé, futur…)",
    titleDarija: "Les temps: passé, présent, futur",
    titleEn: "Tenses (past, future…)",
    emoji: "⏰",
    lessonIds: [
      "futur-proche",
      "passe-compose",
      "avoir-ou-etre",
      "futur-simple",
      "imparfait",
      "passe-recent-progressif",
      "imparfait-vs-passe-compose",
      "futur-proche-vs-simple",
      "depuis-pendant-il-y-a",
      "gx-pronominaux-passe",
      "gx-pendant-en-pour",
    ],
  },
  {
    id: "verbes-bases",
    titleFr: "Verbes essentiels",
    titleDarija: "Verbes mohimmin dyal kol nhar",
    titleEn: "Essential verbs",
    emoji: "🏃",
    lessonIds: [
      "etre-avoir",
      "verbes-er",
      "verbes-cles",
      "verbes-irreguliers",
      "verbes-reflechis",
      "modaux-infinitif",
      "imperatif",
      "gx-imperatif-negatif",
      "gerondif",
    ],
  },
  {
    id: "pronoms",
    titleFr: "Pronoms (le, lui, y, en…)",
    titleDarija: "Pronoms: le, lui, y, en w shabhom",
    titleEn: "Pronouns (le, lui, y, en…)",
    emoji: "🎯",
    lessonIds: [
      "pronoms",
      "possessifs",
      "pronoms-cod-coi",
      "y-en",
      "pronoms-doubles",
      "gx-possessifs-deep",
      "gx-demonstratifs",
      "gx-pronoms-cod-coi-deep",
      "gx-y-en-deep",
      "gx-tout-tous",
    ],
  },
  {
    id: "articles-quantite",
    titleFr: "Articles & quantité",
    titleDarija: "Articles w quantité: du, de, beaucoup de",
    titleEn: "Articles & quantity",
    emoji: "🥖",
    lessonIds: [
      "articles",
      "partitif-quantites",
      "prepositions",
      "gx-partitifs-deep",
      "gx-quantite",
      "gx-prepositions-lieu",
    ],
  },
  {
    id: "adjectifs-adverbes",
    titleFr: "Adjectifs & adverbes",
    titleDarija: "Adjectifs w adverbes: twassef w t9aren",
    titleEn: "Adjectives & adverbs",
    emoji: "🎨",
    lessonIds: [
      "adjectifs",
      "comparatif",
      "superlatif",
      "gx-comparatif-superlatif-deep",
      "gx-adverbes-frequence",
      "gx-meme-aussi",
    ],
  },
  {
    id: "questions-negation",
    titleFr: "Questions & négation",
    titleDarija: "Questions w négation: tsawwel w tgol la",
    titleEn: "Questions & negation",
    emoji: "❓",
    lessonIds: [
      "negation",
      "questions",
      "negation-complete",
      "gx-questions-formes",
      "gx-negation-plus-jamais-rien",
    ],
  },
  {
    id: "connecteurs-phrases",
    titleFr: "Connecteurs & phrases longues",
    titleDarija: "Connecteurs w phrases twal: trbet l'afkar",
    titleEn: "Connectors & longer sentences",
    emoji: "🔗",
    lessonIds: [
      "relatif",
      "relatifs-composes",
      "connecteurs-argumentatifs",
      "nominalisation",
      "discours-rapporte",
      "gx-connecteurs-base",
      "gx-qui-que-ou",
      "gx-si-present",
    ],
  },
  {
    id: "politesse-avance",
    titleFr: "Politesse & niveau avancé",
    titleDarija: "Politesse w niveau avancé: conditionnel, subjonctif",
    titleEn: "Politeness & advanced level",
    emoji: "🙏",
    lessonIds: [
      "conditionnel-politesse",
      "gx-conditionnel-politesse-deep",
      "conditionnel-present",
      "conditionnel-passe",
      "subjonctif-present",
      "subjonctif-passe",
      "concordance-des-temps",
    ],
  },
];

/** One step of the 4-step lesson path for a vocab category. */
export interface CategoryLesson {
  id: string;
  categoryId: string;
  step: 1 | 2 | 3 | 4;
  kind: "decouvrir" | "phrases" | "dialogue" | "test";
  titleDarija: string;
  titleEn: string;
  titleFr: string;
}

/** Category titles (mirrors data/content.ts categoryMeta) for lesson titles. */
const categoryTitles: Record<string, { fr: string; darija: string; en: string }> = {
  salutations: { fr: "Salutations & politesse", darija: "Salam w l'adab", en: "Greetings & politeness" },
  presentation: { fr: "Se présenter", darija: "Nqaddem rassi", en: "Introducing yourself" },
  routine: { fr: "Routine quotidienne", darija: "Routine dyal kol nhar", en: "Daily routine" },
  nombres: { fr: "Nombres & temps", darija: "Ar9am w lwa9t", en: "Numbers & time" },
  calendrier: { fr: "Calendrier & dates", darija: "Calendrier w ttawarikh", en: "Calendar & dates" },
  famille: { fr: "Famille & gens", darija: "L3a2ila w nnass", en: "Family & people" },
  emotions: { fr: "Émotions & caractère", darija: "Lmacha3ir w chchakhsiya", en: "Emotions & character" },
  nourriture: { fr: "Nourriture & boissons", darija: "Lmakla w chrab", en: "Food & drinks" },
  restaurant: { fr: "Au café & restaurant", darija: "F l9ahwa w resto", en: "At the café & restaurant" },
  maison: { fr: "Maison & objets", darija: "Ddar w l7wayej", en: "Home & objects" },
  technologie: { fr: "Technologie & internet", darija: "Technologia w internet", en: "Technology & internet" },
  ville: { fr: "Ville & directions", darija: "Lmdina w tri9", en: "City & directions" },
  urgence: { fr: "Urgences & papiers", darija: "Ttawari2 w lwra9", en: "Emergencies & paperwork" },
  transport: { fr: "Transport & voyage", darija: "Transport w safar", en: "Transport & travel" },
  shopping: { fr: "Shopping & argent", darija: "T9addya w lflouss", en: "Shopping & money" },
  quantites: { fr: "Quantités & mesures", darija: "Lkammiyat w l9iyas", en: "Quantities & measures" },
  vetements: { fr: "Vêtements & couleurs", darija: "L7wayej w lalwan", en: "Clothes & colors" },
  corps: { fr: "Corps & santé", darija: "Ljism w sse7a", en: "Body & health" },
  travail: { fr: "Travail & école", darija: "Lkhedma w lmadrasa", en: "Work & school" },
  professions: { fr: "Professions & métiers", darija: "Lmihan w l7iraf", en: "Professions & jobs" },
  meteo: { fr: "Météo & saisons", darija: "Ljaw w lfossoul", en: "Weather & seasons" },
  loisirs: { fr: "Loisirs & sport", darija: "Lhoubayat w sport", en: "Hobbies & sport" },
  animaux: { fr: "Animaux & nature", darija: "L7ayawanat w tabi3a", en: "Animals & nature" },
  verbes: { fr: "Verbes essentiels", darija: "Af3al mohimma", en: "Essential verbs" },
  "mots-utiles": { fr: "Adjectifs & mots utiles", darija: "Sifat w kalemat nafi3a", en: "Adjectives & useful words" },
};

/**
 * 4-step lesson path for a vocab category:
 * 1 découvrir (words) → 2 phrases (categoryPhrases) → 3 dialogue → 4 test.
 */
export function categoryLessons(categoryId: string): CategoryLesson[] {
  const t = categoryTitles[categoryId] ?? { fr: categoryId, darija: categoryId, en: categoryId };
  const steps: {
    step: 1 | 2 | 3 | 4;
    kind: CategoryLesson["kind"];
    titleDarija: string;
    titleEn: string;
    titleFr: string;
  }[] = [
    {
      step: 1,
      kind: "decouvrir",
      titleDarija: `Nktachef lkelmat: ${t.darija}`,
      titleEn: `Discover the words: ${t.en}`,
      titleFr: `Découvrir les mots : ${t.fr}`,
    },
    {
      step: 2,
      kind: "phrases",
      titleDarija: `Phrases dyal lwa9i3: ${t.darija}`,
      titleEn: `Real-life phrases: ${t.en}`,
      titleFr: `Phrases de la vie réelle : ${t.fr}`,
    },
    {
      step: 3,
      kind: "dialogue",
      titleDarija: `Dialogue: ${t.darija} f conversation`,
      titleEn: `Dialogue: ${t.en} in conversation`,
      titleFr: `Dialogue : ${t.fr} en conversation`,
    },
    {
      step: 4,
      kind: "test",
      titleDarija: `Test: wach 7fedti ${t.darija}?`,
      titleEn: `Test: did you learn ${t.en}?`,
      titleFr: `Test : ${t.fr}`,
    },
  ];
  return steps.map((s) => ({ id: `${categoryId}-l${s.step}`, categoryId, ...s }));
}

const p = (fr: string, darija: string, en: string) => ({ fr, darija, en });

/** Authored real-life phrases for every vocab category (≥4 each, 25 categories). */
export const categoryPhrases: Record<string, { fr: string; darija: string; en: string }[]> = {
  salutations: [
    p("Bonjour, comment allez-vous ?", "Salam, kif dayr (poli)?", "Hello, how are you? (polite)"),
    p("Merci beaucoup, c'est très gentil.", "Choukran bzaf, nta zwin bzaf.", "Thank you very much, that's very kind."),
    p("Excusez-moi, je suis en retard.", "Sma7 liya, ana m3attal.", "Excuse me, I'm late."),
    p("À demain, bonne journée !", "Tal ghadda, nhar zwin!", "See you tomorrow, have a good day!"),
    p("Enchanté de faire votre connaissance.", "Ferhan b ma3riftak (poli).", "Pleased to meet you. (polite)"),
  ],
  presentation: [
    p("Je m'appelle Amine, je viens du Maroc.", "Smiti Amine, ana men lMaghrib.", "My name is Amine, I come from Morocco."),
    p("J'habite à Paris depuis six mois.", "Saken f Paris men 6 chhour.", "I've lived in Paris for six months."),
    p("Je cherche un travail dans la restauration.", "Kan9alleb 3la khedma f restauration.", "I'm looking for a job in catering."),
    p("Je parle arabe et un peu français.", "Kanhder l3arabiya w chwiya français.", "I speak Arabic and a little French."),
    p("Voici mon numéro de téléphone.", "Hada numéro dyali.", "Here is my phone number."),
  ],
  routine: [
    p("Je me lève à six heures tous les jours.", "Kanfi9 m3a 6 kol nhar.", "I get up at six every day."),
    p("Je prends le petit-déjeuner avant de partir.", "Kanfater 9bal ma nmchi.", "I have breakfast before leaving."),
    p("Après le travail, je rentre à la maison.", "Men be3d lkhedma, kanrja3 l dar.", "After work, I go home."),
    p("Le soir, je révise mon français.", "F l3chiya, kanraje3 français dyali.", "In the evening, I revise my French."),
    p("Je me couche tôt parce que je travaille demain.", "Kann3es bekri hit ghadi nkhdem ghadda.", "I go to bed early because I work tomorrow."),
  ],
  nombres: [
    p("Ça coûte combien, s'il vous plaît ?", "Bch7al hada, 3afak?", "How much is this, please?"),
    p("Il est huit heures et demie.", "Ssa3a tmanya w nos.", "It's half past eight."),
    p("J'ai rendez-vous à quatorze heures.", "3ndi rendez-vous m3a 14:00.", "I have an appointment at 2 pm."),
    p("Mon numéro, c'est le zéro six…", "Numéro dyali kaybda b 06…", "My number starts with 06…"),
    p("Je travaille quarante heures par semaine.", "Kankhadem 40 sa3a f simana.", "I work forty hours a week."),
  ],
  calendrier: [
    p("Aujourd'hui, c'est lundi.", "Lyoum ltnin.", "Today is Monday."),
    p("Je suis libre le week-end prochain.", "Ana khawi l week-end jay.", "I'm free next weekend."),
    p("Mon anniversaire, c'est le trois mai.", "3id miladi nhar 3 mai.", "My birthday is on May 3rd."),
    p("Le magasin est fermé le dimanche.", "Lmagasin msdoud nhar l7ad.", "The shop is closed on Sundays."),
    p("On se voit la semaine prochaine ?", "Ntchawfou simana jaya?", "Shall we meet next week?"),
  ],
  famille: [
    p("Ma famille habite au Maroc.", "L3a2ila dyali sakna f lMaghrib.", "My family lives in Morocco."),
    p("J'ai deux frères et une sœur.", "3ndi joj khout w okht wa7da.", "I have two brothers and one sister."),
    p("Je téléphone à ma mère tous les dimanches.", "Kan3ayyet l ommi kol 7ad.", "I call my mother every Sunday."),
    p("C'est mon ami, il s'appelle Yassine.", "Hada sa7bi, smito Yassine.", "This is my friend, his name is Yassine."),
    p("Ma famille me manque beaucoup.", "Kantwa7ech l3a2ila dyali bzaf.", "I miss my family a lot."),
  ],
  emotions: [
    p("Je suis fatigué mais content.", "Ana 3ayyan walakin ferhan.", "I'm tired but happy."),
    p("Je suis un peu stressé pour l'entretien.", "Ana chwiya m9alla9 3la l'entretien.", "I'm a bit stressed about the interview."),
    p("Ça me fait plaisir de te voir.", "Kayferrehni nchoufk.", "It makes me happy to see you."),
    p("Ne t'inquiète pas, ça va aller.", "Ma t9alla9ch, ghadi ykoun khir.", "Don't worry, it will be fine."),
    p("Je suis fier de mon travail.", "Ana fakhour b lkhedma dyali.", "I'm proud of my work."),
  ],
  nourriture: [
    p("Je voudrais du pain et du lait.", "Bghit khobz w 7lib.", "I'd like some bread and milk."),
    p("Je ne mange pas de porc.", "Ma kanakolch l7am l7allouf.", "I don't eat pork."),
    p("Les légumes sont frais au marché.", "Lkhodra triya f souk.", "The vegetables are fresh at the market."),
    p("Un café sans sucre, s'il vous plaît.", "9ahwa bla sokkar, 3afak.", "A coffee without sugar, please."),
    p("J'ai faim, on mange quelque chose ?", "Ana ji3an, naklou chi 7aja?", "I'm hungry, shall we eat something?"),
  ],
  restaurant: [
    p("Une table pour deux, s'il vous plaît.", "Tabla l joj, 3afak.", "A table for two, please."),
    p("Je voudrais le menu du jour.", "Bghit menu dyal lyoum.", "I'd like today's set menu."),
    p("L'addition, s'il vous plaît.", "L7sab, 3afak.", "The bill, please."),
    p("C'est délicieux, merci chef !", "Bnina bzaf, choukran chef!", "It's delicious, thank you chef!"),
    p("Je travaille comme plongeur dans ce restaurant.", "Kankhadem plongeur f had restaurant.", "I work as a dishwasher in this restaurant."),
  ],
  maison: [
    p("Mon appartement est petit mais propre.", "L'appartement dyali sghir walakin n9i.", "My flat is small but clean."),
    p("Le loyer est de six cents euros par mois.", "Lkra 600 euro f chhar.", "The rent is six hundred euros a month."),
    p("Il y a un problème avec l'eau chaude.", "Kayn mochkil m3a lma skhoun.", "There's a problem with the hot water."),
    p("Je cherche une chambre près du travail.", "Kan9alleb 3la bit 9rib l khedma.", "I'm looking for a room near work."),
    p("Les clés sont sur la table.", "Swarat 3la tabla.", "The keys are on the table."),
  ],
  technologie: [
    p("Mon téléphone n'a plus de batterie.", "Téléphone dyali salat lih batterie.", "My phone has no battery left."),
    p("Je vous envoie mon CV par e-mail.", "Ghadi nsayfet lik CV b email.", "I'll send you my CV by email."),
    p("Le wifi ne marche pas ici.", "Wifi ma khaddamch hna.", "The wifi doesn't work here."),
    p("Pouvez-vous m'envoyer l'adresse par message ?", "Ymken tsayfet liya l'adresse b message?", "Can you send me the address by message?"),
    p("Je cherche du travail sur internet.", "Kan9alleb 3la khedma f internet.", "I'm looking for work on the internet."),
  ],
  ville: [
    p("Excusez-moi, où est la gare ?", "Sma7 liya, fin kayna la gare?", "Excuse me, where is the station?"),
    p("C'est loin d'ici ?", "Wach b3id men hna?", "Is it far from here?"),
    p("Allez tout droit, puis tournez à gauche.", "Sir nichan, men be3d dour 3la lissar.", "Go straight, then turn left."),
    p("La banque est en face du marché.", "La banque 9oddam souk.", "The bank is opposite the market."),
    p("Je suis perdu, pouvez-vous m'aider ?", "Ana talef, ymken t3awenni?", "I'm lost, can you help me?"),
  ],
  urgence: [
    p("J'ai perdu mes papiers.", "Diya3t lwra9 dyali.", "I've lost my papers."),
    p("Appelez une ambulance, s'il vous plaît !", "3ayytou l ambulance, 3afak!", "Call an ambulance, please!"),
    p("Je dois renouveler mon titre de séjour.", "Khasni njadded titre de séjour dyali.", "I need to renew my residence permit."),
    p("Où est le commissariat le plus proche ?", "Fin kayn a9rab commissariat?", "Where is the nearest police station?"),
    p("J'ai besoin d'aide, c'est urgent.", "Khasni lmosa3ada, hada urgent.", "I need help, it's urgent."),
  ],
  transport: [
    p("Un ticket pour Paris, s'il vous plaît.", "Ticket l Paris, 3afak.", "A ticket to Paris, please."),
    p("Le train est en retard de dix minutes.", "Train m3attal b 10 d9aye9.", "The train is ten minutes late."),
    p("Je descends à la prochaine station.", "Ghadi nanzel f station jaya.", "I get off at the next station."),
    p("Le RER est en grève aujourd'hui.", "RER f grève lyoum.", "The RER is on strike today."),
    p("Combien de temps pour aller à l'aéroport ?", "Ch7al dyal lwa9t bach nwssel l matar?", "How long to get to the airport?"),
  ],
  shopping: [
    p("C'est trop cher pour moi.", "Hada ghali bzaf 3liya.", "That's too expensive for me."),
    p("Vous avez une taille plus grande ?", "3ndekom taille kber?", "Do you have a bigger size?"),
    p("Je paie par carte, s'il vous plaît.", "Ghadi nkhelles b carte, 3afak.", "I'll pay by card, please."),
    p("Il y a des soldes cette semaine.", "Kaynin soldes had simana.", "There are sales this week."),
    p("Je cherche des chaussures pour le travail.", "Kan9alleb 3la sabbat l khedma.", "I'm looking for shoes for work."),
  ],
  quantites: [
    p("Un kilo de pommes, s'il vous plaît.", "Kilo dyal teffa7, 3afak.", "A kilo of apples, please."),
    p("C'est assez, merci.", "Kafi, choukran.", "That's enough, thank you."),
    p("Il y a beaucoup de monde au marché.", "Kayn bzaf dyal nnass f souk.", "There are a lot of people at the market."),
    p("Un peu plus, s'il vous plaît.", "Chwiya kter, 3afak.", "A little more, please."),
    p("La moitié pour toi, la moitié pour moi.", "Nos lik, nos liya.", "Half for you, half for me."),
  ],
  vetements: [
    p("Je porte un uniforme au travail.", "Kanlebes uniforme f lkhedma.", "I wear a uniform at work."),
    p("Cette chemise est trop petite.", "Had l9amija sgira bzaf.", "This shirt is too small."),
    p("J'aime les couleurs simples : noir et blanc.", "Kan7ebb lalwan sahlin: k7al w byad.", "I like simple colors: black and white."),
    p("Il fait froid, mets un manteau.", "Lberd, lebes manteau.", "It's cold, put on a coat."),
    p("Où sont les cabines d'essayage ?", "Fin kaynin cabines dyal l9iyas?", "Where are the fitting rooms?"),
  ],
  corps: [
    p("J'ai mal à la tête aujourd'hui.", "Rassi kaydarni lyoum.", "I have a headache today."),
    p("Je dois aller chez le médecin.", "Khasni nmchi 3nd tbib.", "I need to go to the doctor."),
    p("Je suis malade, je ne peux pas travailler.", "Ana mrid, ma ymkench nkhdem.", "I'm sick, I can't work."),
    p("Où est la pharmacie la plus proche ?", "Fin kayna a9rab pharmacie?", "Where is the nearest pharmacy?"),
    p("Je me sens mieux, merci.", "Kan7ess b rassi hsen, choukran.", "I feel better, thank you."),
  ],
  travail: [
    p("Je cherche un emploi à temps plein.", "Kan9alleb 3la khedma temps plein.", "I'm looking for a full-time job."),
    p("Voici mon CV, je suis disponible tout de suite.", "Hada CV dyali, ana disponible daba.", "Here is my CV, I'm available right away."),
    p("Quels sont les horaires de travail ?", "Chnou homa horaires dyal lkhedma?", "What are the working hours?"),
    p("J'ai de l'expérience en cuisine.", "3ndi expérience f lkouzina.", "I have experience in the kitchen."),
    p("Le salaire est payé à la fin du mois.", "Salaire kaytkhelles f akhir chhar.", "The salary is paid at the end of the month."),
  ],
  professions: [
    p("Je suis plongeur, je veux devenir cuisinier.", "Ana plongeur, bghit nwelli cuisinier.", "I'm a dishwasher, I want to become a cook."),
    p("Elle travaille comme femme de ménage à l'hôtel.", "Kat khadem femme de ménage f l'hôtel.", "She works as a housekeeper at the hotel."),
    p("Le livreur arrive à midi.", "Livreur ghadi ywssel m3a nos nhar.", "The delivery driver arrives at noon."),
    p("Mon patron est gentil et juste.", "Lpatron dyali zwin w 3adel.", "My boss is kind and fair."),
    p("Je veux travailler dans la logistique.", "Bghit nkhdem f logistique.", "I want to work in logistics."),
  ],
  meteo: [
    p("Il fait beau aujourd'hui.", "Ljo zwin lyoum.", "The weather is nice today."),
    p("Il va pleuvoir demain, prends un parapluie.", "Ghadi tkoun chta ghadda, khod parapluie.", "It will rain tomorrow, take an umbrella."),
    p("En hiver, il fait très froid à Paris.", "F chta, lberd bzaf f Paris.", "In winter, it's very cold in Paris."),
    p("Le soleil se lève tôt en été.", "Chams katla3 bekri f sif.", "The sun rises early in summer."),
    p("Quelle est la météo pour le week-end ?", "Chnou météo l week-end?", "What's the weather for the weekend?"),
  ],
  loisirs: [
    p("Le dimanche, je joue au football avec mes amis.", "Nhar l7ad, kanla3b kora m3a shabbi.", "On Sundays, I play football with my friends."),
    p("J'aime écouter de la musique le soir.", "Kan7ebb nsma3 lmousi9a f l3chiya.", "I like listening to music in the evening."),
    p("On va au cinéma ce soir ?", "Ghadi nmchiw l cinéma had lila?", "Shall we go to the cinema tonight?"),
    p("Je fais du sport deux fois par semaine.", "Kandir sport joj marrat f simana.", "I do sport twice a week."),
    p("Pendant mon temps libre, j'apprends le français.", "F wa9t lfaragh, kant3allem français.", "In my free time, I learn French."),
  ],
  animaux: [
    p("J'aime les chats, ils sont calmes.", "Kan7ebb l9tat, homa hadyin.", "I like cats, they are calm."),
    p("Il y a un parc avec des arbres près d'ici.", "Kayn parc b chjar 9rib men hna.", "There's a park with trees near here."),
    p("Le chien de mon voisin aboie beaucoup.", "Lkelb dyal jarna kaynba7 bzaf.", "My neighbour's dog barks a lot."),
    p("En été, les fleurs sont belles.", "F sif, lward zwin.", "In summer, the flowers are beautiful."),
    p("Je préfère la nature à la ville.", "Kanfaddel tabi3a 3la lmdina.", "I prefer nature to the city."),
  ],
  verbes: [
    p("Je veux apprendre le français rapidement.", "Bghit nt3allem français b zerba.", "I want to learn French quickly."),
    p("Pouvez-vous répéter lentement, s'il vous plaît ?", "Ymken t3awed b chwiya, 3afak?", "Can you repeat slowly, please?"),
    p("Je dois partir maintenant.", "Khasni nmchi daba.", "I have to leave now."),
    p("Elle sait cuisiner très bien.", "Kat3raf ttayyeb mzyan bzaf.", "She can cook very well."),
    p("Nous allons travailler ensemble demain.", "Ghadi nkhdmo m3a ba3dna ghadda.", "We're going to work together tomorrow."),
  ],
  "mots-utiles": [
    p("C'est important pour mon avenir.", "Hada mohim l mosta9bal dyali.", "It's important for my future."),
    p("Ce travail est difficile mais intéressant.", "Had lkhedma s3iba walakin mohimma.", "This job is difficult but interesting."),
    p("D'abord je finis, ensuite je pars.", "Lawel nsali, men be3d nmchi.", "First I finish, then I leave."),
    p("Peut-être demain, je ne suis pas sûr.", "Yemken ghadda, ma anaach mota2akked.", "Maybe tomorrow, I'm not sure."),
    p("Bien sûr, avec plaisir !", "Tab3an, b koul ferha!", "Of course, with pleasure!"),
  ],
};

/** One lesson per oral section (data/oral.ts oralSections, 10 sections). */
export const oralLessons: {
  id: string;
  sectionId: string;
  titleDarija: string;
  titleEn: string;
  titleFr: string;
  goalDarija: string;
  goalEn: string;
}[] = [
  {
    id: "oral-contractions",
    sectionId: "contractions",
    titleDarija: "Contractions: chuis, chais pas, t'as…",
    titleEn: "Contractions: chuis, chais pas, t'as…",
    titleFr: "Contractions : chuis, chais pas, t'as…",
    goalDarija: "Tfhem les Français mli kayhdro b zerba, w tgol chuis/chais pas m3a shabek bla ma tbane ghalet.",
    goalEn: "Understand French people speaking fast, and say chuis/chais pas with friends without sounding wrong.",
  },
  {
    id: "oral-fillers",
    sectionId: "fillers",
    titleDarija: "Kelmat dyal tafkir: euh, ben, genre, du coup",
    titleEn: "Fillers: euh, ben, genre, du coup",
    titleFr: "Les petits mots pour réfléchir : euh, ben, du coup",
    goalDarija: "T3ammer lfaragh mli katfakker, bla ma tskot wla tgol «euh» b anglais.",
    goalEn: "Fill the silence while you think, without freezing or switching to English.",
  },
  {
    id: "oral-reactions",
    sectionId: "reactions",
    titleDarija: "Réactions: ah bon ?! sérieux ?! oh là là",
    titleEn: "Reactions: ah bon ?! sérieux ?! oh là là",
    titleFr: "Réactions : ah bon ?! sérieux ?! oh là là",
    goalDarija: "Treagir b zerba w b tari9a tabi3iya mli tsma3 khabar jdid.",
    goalEn: "React quickly and naturally when you hear news.",
  },
  {
    id: "oral-accord",
    sectionId: "accord",
    titleDarija: "Accord w désaccord: carrément, pas trop, ça dépend",
    titleEn: "Agree / disagree: carrément, pas trop, ça dépend",
    titleFr: "Accord et désaccord : carrément, ça dépend",
    goalDarija: "Tgol ah, la, wla «ça dépend» b tari9a dyal les Français, bla ma tban 9ase7.",
    goalEn: "Say yes, no, or “it depends” the French way, without sounding harsh.",
  },
  {
    id: "oral-argot",
    sectionId: "argot",
    titleDarija: "Argot poli: boulot, pote, bouffe, fric (b 7adar)",
    titleEn: "Friendly slang: boulot, pote, bouffe (with care)",
    titleFr: "Argot gentil : boulot, pote, bouffe",
    goalDarija: "Tfhem argot dyal kol nhar w t3raf imta tsta3mlou w imta la (jamais m3a patron).",
    goalEn: "Understand everyday slang and know when to use it — and when not to (never with a boss).",
  },
  {
    id: "oral-verlan",
    sectionId: "verlan",
    titleDarija: "Verlan: ghir 3refha, ma tsta3melhach",
    titleEn: "Verlan: recognize it, don't use it",
    titleFr: "Le verlan : comprendre, pas utiliser",
    goalDarija: "Tfhem kelmat bhal meuf, ouf, chelou mli tsma3hom, bla ma tsta3melhom nta.",
    goalEn: "Understand words like meuf, ouf, chelou when you hear them, without using them yourself.",
  },
  {
    id: "oral-expressions",
    sectionId: "expressions",
    titleDarija: "Expressions dyal kol nhar: ça marche, c'est pas grave",
    titleEn: "Everyday expressions: ça marche, c'est pas grave",
    titleFr: "Expressions de tous les jours : ça marche, c'est pas grave",
    goalDarija: "Tsta3mel les expressions li kaygolo les Français kol nhar bach tban naturel.",
    goalEn: "Use the expressions French people say every day so you sound natural.",
  },
  {
    id: "oral-connecteurs",
    sectionId: "connecteurs",
    titleDarija: "Connecteurs oraux: du coup, en fait, par contre",
    titleEn: "Spoken connectors: du coup, en fait, par contre",
    titleFr: "Connecteurs oraux : du coup, en fait, par contre",
    goalDarija: "Trbet l'afkar dyalek f lhedra b du coup w en fait bhal les natifs.",
    goalEn: "Link your ideas in speech with du coup and en fait like native speakers.",
  },
  {
    id: "oral-quantite",
    sectionId: "quantite",
    titleDarija: "Quantité w intensité: grave, trop, vachement, un peu",
    titleEn: "Quantity & intensity: grave, trop, vachement, un peu",
    titleFr: "Quantité et intensité : grave, trop, un peu",
    goalDarija: "Tgol ch7al w b ch7al dyal l9ouwa: «c'est grave bon», «un peu fatigué».",
    goalEn: "Say how much and how strongly: «c'est grave bon», «un peu fatigué».",
  },
  {
    id: "oral-temps",
    sectionId: "temps",
    titleDarija: "Lwa9t f l'oral: tout à l'heure, l'autre jour, bientôt",
    titleEn: "Spoken time: tout à l'heure, l'autre jour, bientôt",
    titleFr: "Parler du temps : tout à l'heure, l'autre jour",
    goalDarija: "Tgol imta w9e3 chi 7aja wla ghadi tw9e3, b kelmat dyal l'oral machi dyal lktab.",
    goalEn: "Say when something happened or will happen, with spoken words, not textbook ones.",
  },
];
