import type { GrammarLesson, VerbTable } from "../lib/types";
import { levelGrammarLessons, levelGrammarLevel } from "./grammar-levels";

const coreGrammarLessons: GrammarLesson[] = [
  {
    id: "etre-avoir",
    titleFr: "Être & avoir",
    titleDarija: "Être w avoir: joj verbes ma ymkench t3ich bla bihom",
    titleEn: "To be & to have",
    emoji: "⭐",
    introDarija:
      "Être kay3ni «koun / ana, nta...» w avoir kay3ni «3ndi». B had joj ghadi tgol chkoun nta, mnin jiti, w chnou 3ndek — l'base dyal ay conversation!",
    introEn:
      "Être means “to be” and avoir means “to have”. With just these two you can say who you are, where you're from, and what you have — the base of every conversation!",
    blocks: [
      {
        heading: "Être — koun (to be)",
        lines: [
          "Je suis marocain. — ana maghribi / I am Moroccan (masculine)",
          "Je suis marocaine. — ana maghribiya / I am Moroccan (feminine)",
          "Tu es étudiant ? — wach nta talib? / Are you a student?",
          "Il est fatigué. / Elle est fatiguée. — huwa 3yan / hiya 3yana / He / She is tired",
          "Nous sommes à Casablanca. — hna f Casa / We are in Casablanca",
          "Vous êtes français ? — wach ntouma fransawiyin? / Are you French?",
          "Ils sont en retard. / Elles sont en retard. — huma m3atlin / They are late",
        ],
      },
      {
        heading: "Avoir — 3ndi (to have)",
        lines: [
          "J'ai un frère et une sœur. — 3ndi khouya w khti / I have a brother and a sister",
          "Tu as un stylo ? — wach 3ndek stylo? / Do you have a pen?",
          "Il a une voiture. / Elle a un vélo. — 3ndo tonobil / 3ndha vélo / He has a car / She has a bike",
          "Nous avons cours à neuf heures. — 3ndna cours m3a ts3oud / We have class at nine",
          "Vous avez l'heure ? — wach 3ndek lwa9t? / Do you have the time?",
          "Ils ont deux enfants. — 3ndhom joj wlad / They have two children",
        ],
      },
      {
        heading: "⚠️ Pièges — ghalatat kayt3awdou",
        lines: [
          "L'âge b avoir, machi b être: J'ai vingt ans. — 3ndi 20 3am / I am twenty (NOT: je suis vingt ans ❌)",
          "La faim, la soif, froid, chaud b avoir: J'ai faim. — ana ji3an / I am hungry",
          "J'ai soif. — ana 3tchan / I am thirsty · J'ai froid. — ana bardan / I am cold",
          "Qbel voyelle, je kaywelli j' : je + ai → j'ai · je suis kayba9a je suis",
          "Être l l'mihna bla article: Je suis professeur. — ana ostad / I am a teacher",
        ],
      },
    ],
    table: {
      caption: "Être & avoir au présent",
      rows: [
        ["je", "suis · ai"],
        ["tu", "es · as"],
        ["il / elle / on", "est · a"],
        ["nous", "sommes · avons"],
        ["vous", "êtes · avez"],
        ["ils / elles", "sont · ont"],
      ],
    },
    questions: [
      {
        q: "Je ___ marocain et j'habite à Rabat.",
        options: ["suis", "es", "est"],
        answer: 0,
        whyDarija: "M3a je, être kaywelli suis: je suis. Es hiya dyal tu, w est dyal il/elle.",
        whyEn: "With je, être becomes suis: je suis. Es goes with tu, est with il/elle.",
      },
      {
        q: "Elle ___ vingt-deux ans.",
        options: ["est", "a", "as"],
        answer: 1,
        whyDarija: "L'âge f lfrancais b avoir: elle a 22 ans. As hiya dyal tu.",
        whyEn: "Age uses avoir in French: elle a 22 ans. As goes with tu.",
      },
      {
        q: "Nous ___ en retard, désolé !",
        options: ["sommes", "êtes", "sont"],
        answer: 0,
        whyDarija: "Nous + sommes. Êtes dyal vous, w sont dyal ils/elles.",
        whyEn: "Nous + sommes. Êtes goes with vous, sont with ils/elles.",
      },
      {
        q: "Vous ___ un frère ?",
        options: ["avons", "ont", "avez"],
        answer: 2,
        whyDarija: "Vous + avez. Avons dyal nous, w ont dyal ils/elles.",
        whyEn: "Vous + avez. Avons goes with nous, ont with ils/elles.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Je suis faim.", "J'ai faim.", "Je ai faim."],
        answer: 1,
        whyDarija: "La faim b avoir: j'ai faim. W je + ai kaywelli j'ai, machi je ai.",
        whyEn: "Hunger uses avoir: j'ai faim. And je + ai contracts to j'ai, never je ai.",
      },
    ],
  },
  {
    id: "pronoms",
    titleFr: "Les pronoms sujets",
    titleDarija: "Les pronoms: ana, nta, huwa, hna...",
    titleEn: "Subject pronouns",
    emoji: "👥",
    introDarija:
      "F darija ymken tgol «kanmchi» bla «ana», walakin f lfrancais l'pronom darouri dima: je, tu, il... Ghadi t3allemhom w ghadi t3raf imta tgol tu w imta vous.",
    introEn:
      "In Darija you can drop “ana”, but in French the pronoun is always required: je, tu, il... You'll learn them all, plus when to say tu vs vous.",
    blocks: [
      {
        heading: "Les pronoms — l'lista kamla",
        lines: [
          "je — ana / I : Je parle français. — kanhder b lfrancais / I speak French",
          "tu — nta / nti / you (one friend) : Tu habites où ? — fin saken? / Where do you live?",
          "il — huwa / he : Il travaille à Agadir. — kaykhdem f Agadir / He works in Agadir",
          "elle — hiya / she : Elle étudie la médecine. — kat9ra ttib / She studies medicine",
          "on — hna / nnas b sfah 3amma / we, people in general : On va au marché. — ghadi nmchiw l souk / We're going to the market",
          "nous — hna / we : Nous apprenons le français. — kant3almou lfrancais / We are learning French",
          "vous — ntouma, wla nta b ihtiram / you (plural or polite) : Vous parlez arabe ? — wach kathedrou b l3arabiya? / Do you speak Arabic?",
          "ils — huma (rjal wla mkhaltin) / they (masc. or mixed) : Ils sont marocains. — huma magharba / They are Moroccan",
          "elles — huma (ghir lbnat) / they (all feminine) : Elles sont étudiantes. — huma talibat / They are students",
        ],
      },
      {
        heading: "Tu ou vous ? — imta tgol chnou",
        lines: [
          "Tu: m3a sahbek, 3a2iltek, wla chi hed f 3omrek — Tu veux un thé ? — bghiti atay? / Do you want tea? (to a friend)",
          "Vous: m3a chi hed kbir, l'ostad, l'modir, wla chi hed ma kat3arfouch — Vous voulez un café, monsieur ? — bghiti 9ahwa a sidi? / Would you like a coffee, sir?",
          "Vous hiya tani l'jam3 dyal tu: ntouma — Vous êtes prêts ? — wach ntouma wajdin? / Are you (all) ready?",
          "Ila ma 3raftich, bda b vous: ihtiram ma kayderch! / When in doubt, start with vous — respect never hurts!",
        ],
      },
      {
        heading: "On — l'pronom l'machhour f l'hdra",
        lines: [
          "F l'hdra l'yawmiya, lfransawiyin kaysta3mlou on bzaf fi 3iwad nous: On mange ? — ghadi naklou? / Shall we eat?",
          "On kayakhoud l'verbe dyal il/elle: on va, on est, on a — machi on allons ❌",
          "On ymken ykoun tani «nnas» b sfah 3amma: En France, on parle français. — f Fransa, nnas kayhedrou b lfrancais / In France, people speak French",
        ],
      },
    ],
    table: {
      caption: "Pronoms sujets",
      rows: [
        ["je", "ana · I"],
        ["tu", "nta / nti · you (familiar)"],
        ["il / elle", "huwa / hiya · he / she"],
        ["on", "hna (f l'hdra) · we / people"],
        ["nous", "hna · we"],
        ["vous", "ntouma / nta b ihtiram · you (plural / polite)"],
        ["ils / elles", "huma · they"],
      ],
    },
    questions: [
      {
        q: "___ parle français et arabe. (ana)",
        options: ["Tu", "Je", "Il"],
        answer: 1,
        whyDarija: "Ana hiya je: je parle. Tu hiya nta, w il hiya huwa.",
        whyEn: "“I” is je: je parle. Tu is you, il is he.",
      },
      {
        q: "Fatima est étudiante. ___ étudie à l'université.",
        options: ["Il", "Elles", "Elle"],
        answer: 2,
        whyDarija: "Fatima bent wa7da, donc elle. Il l rjel, w elles l bzaf dyal lbnat.",
        whyEn: "Fatima is one woman, so elle. Il is for a man, elles for several women.",
      },
      {
        q: "Tu parles à ton professeur. Tu dis :",
        options: ["Tu pouvez m'aider ?", "Vous pouvez m'aider ?", "Ils peuvent m'aider ?"],
        answer: 1,
        whyDarija: "M3a l'ostad, ihtiram: vous. W tu pouvez ghalat, tu kayakhoud peux.",
        whyEn: "With a teacher, be polite: vous. Also tu pouvez is wrong — tu takes peux.",
      },
      {
        q: "Mes sœurs sont à la maison. ___ regardent la télé.",
        options: ["Ils", "Elle", "Elles"],
        answer: 2,
        whyDarija: "Khwati bnat w bzaf, donc elles. Ils l rjal wla mkhaltin.",
        whyEn: "Sisters are several women, so elles. Ils is for men or mixed groups.",
      },
      {
        q: "On ___ au cinéma ce soir ?",
        options: ["allons", "va", "allez"],
        answer: 1,
        whyDarija: "On kayakhoud l'verbe dyal il: on va. Allons dyal nous, w allez dyal vous.",
        whyEn: "On takes the il form: on va. Allons goes with nous, allez with vous.",
      },
    ],
  },
  {
    id: "articles",
    titleFr: "Les articles",
    titleDarija: "Le, la, un, une: sghir walakin mohim bzaf",
    titleEn: "Articles (le, la, un, une...)",
    emoji: "🏷️",
    introDarija:
      "Kol ism f lfrancais 3ndo genre: masculin wla féminin, w l'article kayban bih. Ma tkhafch — b chwiya dyal l'astuces ghadi twelli t3rafhom b souhoula!",
    introEn:
      "Every French noun has a gender, masculine or feminine, and the article shows it. Don't worry — with a few tricks you'll spot them easily!",
    blocks: [
      {
        heading: "Le, la, les — «l'» dyal darija (the)",
        lines: [
          "le + masculin : le livre — lktab / the book · le café — l9ahwa / the coffee",
          "la + féminin : la maison — ddar / the house · la voiture — ttonobil / the car",
          "l' qbel voyelle : l'école — lmdrasa / the school · l'ami — ssahib / the friend",
          "les + pluriel (masculin wla féminin) : les livres, les maisons — lktob, ddyour / the books, the houses",
          "J'aime le thé à la menthe. — kanbghi atay b nna3na3 / I love mint tea",
        ],
      },
      {
        heading: "Un, une, des — «wahed / wa7da» (a, some)",
        lines: [
          "un + masculin : un livre — wahed lktab / a book · un jour — wahed nhar / a day",
          "une + féminin : une maison — wa7da ddar / a house · une question — wahed ssou2al / a question",
          "des + pluriel : des livres — ktob / (some) books · des amis — shab / (some) friends",
          "Je cherche un hôtel. — kan9alleb 3la wahed l'hotel / I'm looking for a hotel",
          "Tu as une sœur ? — wach 3ndek wa7da kht? / Do you have a sister?",
        ],
      },
      {
        heading: "Du, de la, des — «chwiya mn» (some)",
        lines: [
          "du + masculin : du pain — lkhobz (chwiya mno) / some bread · du sucre — ssokkar / some sugar",
          "de la + féminin : de la salade — sslata / some salad · de la musique — lmousi9a / some music",
          "de l' qbel voyelle : de l'eau — lma / some water · de l'huile d'olive — zit l3oud / some olive oil",
          "Je voudrais du pain et de l'eau, s'il vous plaît. — bghit chwiya dyal lkhobz w lma, 3afak / I'd like some bread and water, please",
        ],
      },
      {
        heading: "💡 Astuces l genre — kifach t3raf masculin wla féminin",
        lines: [
          "T3allem l'ism dima m3a l'article dyalo: machi ghir «maison», walakin «la maison»",
          "Les mots en -tion, -sion, -té, -ette ghaliban féminin: la question, la télévision, la liberté, la baguette",
          "Les mots en -age, -ment, -eau ghaliban masculin: le voyage, le moment, le château (exception: la plage, la page, l'image)",
          "Les jours w les langues masculin: le lundi, le français, l'arabe",
          "Ghlat f genre machi karita: nnas ghadi yfahmouk, w b l'wa9t ghadi t3allem",
        ],
      },
    ],
    table: {
      caption: "Les articles en un coup d'œil",
      rows: [
        ["le / la / l'", "the (masc. / fém. / voyelle)"],
        ["les", "the (pluriel)"],
        ["un / une", "a (masc. / fém.)"],
        ["des", "some (pluriel)"],
        ["du / de la / de l'", "some (masc. / fém. / voyelle)"],
      ],
    },
    questions: [
      {
        q: "Je cherche ___ maison près de la plage.",
        options: ["un", "une", "des"],
        answer: 1,
        whyDarija: "Maison féminin (la maison), donc une maison. Un l masculin, w des l pluriel.",
        whyEn: "Maison is feminine (la maison), so une maison. Un is masculine, des is plural.",
      },
      {
        q: "___ école est fermée aujourd'hui.",
        options: ["Le", "La", "L'"],
        answer: 2,
        whyDarija: "École katbda b voyelle (é), donc l'école — machi le wla la.",
        whyEn: "École starts with a vowel (é), so l'école — not le or la.",
      },
      {
        q: "Tu veux ___ pain ?",
        options: ["du", "de la", "le"],
        answer: 0,
        whyDarija: "Pain masculin w bghina «chwiya», donc du pain. De la l féminin.",
        whyEn: "Pain is masculine and we mean “some”, so du pain. De la is for feminine nouns.",
      },
      {
        q: "J'aime ___ livres de cette auteure.",
        options: ["le", "les", "une"],
        answer: 1,
        whyDarija: "Livres pluriel, donc les livres. Le l wahed masculin, w une l wa7da féminin.",
        whyEn: "Livres is plural, so les livres. Le is singular masculine, une singular feminine.",
      },
      {
        q: "Elle boit ___ eau après le sport.",
        options: ["du", "de la", "de l'"],
        answer: 2,
        whyDarija: "Eau katbda b voyelle, donc de l'eau. Du l masculin, de la l féminin bla voyelle.",
        whyEn: "Eau starts with a vowel, so de l'eau. Du is masculine, de la feminine before a consonant.",
      },
    ],
  },
  {
    id: "verbes-er",
    titleFr: "Le présent en -er",
    titleDarija: "Les verbes en -er: l'groupe l'kbir w ssahel",
    titleEn: "Present tense of -er verbs",
    emoji: "🔤",
    introDarija:
      "Aksar les verbes f lfrancais kaytsalaw b -er, w kollhom kaytbadlou b nafs ttari9a. T3allem pattern wahed, w ghadi t9der tsta3mel mi2at dyal les verbes!",
    introEn:
      "Most French verbs end in -er, and they all change the same way. Learn one pattern and you can use hundreds of verbs!",
    blocks: [
      {
        heading: "Le pattern — parler (hder / to speak)",
        lines: [
          "parler → enlève -er, zid les terminaisons: -e, -es, -e, -ons, -ez, -ent",
          "Je parle français. — kanhder b lfrancais / I speak French",
          "Tu parles arabe ? — wach katheder b l3arabiya? / Do you speak Arabic?",
          "Il / Elle parle anglais. — huwa / hiya kayheder b lingliziya / He / She speaks English",
          "Nous parlons darija à la maison. — kanhedrou b darija f ddar / We speak Darija at home",
          "Vous parlez trop vite ! — kathedrou b zerba bzaf! / You speak too fast!",
          "Ils / Elles parlent avec le professeur. — kayhedrou m3a l'ostad / They speak with the teacher",
          "⚠️ -ent dyal ils/elles ma kaytsma3ch: ils parlent kaytsma3 b7al il parle",
        ],
      },
      {
        heading: "Des verbes -er très utiles — verbes mohimin",
        lines: [
          "habiter (sken / to live) : J'habite à Fès. — saken f Fès / I live in Fès",
          "travailler (khdem / to work) : Elle travaille dans un hôpital. — katkhdem f wahed sbitar / She works in a hospital",
          "manger (kla / to eat) : Nous mangeons du couscous le vendredi. — kanaklou lkesksou nhar ljem3a / We eat couscous on Fridays",
          "regarder (chaf / to watch) : Tu regardes le match ? — wach katfarrej f lmatch? / Are you watching the match?",
          "aimer (bgha / to like, love) : J'aime la musique. — kanbghi lmousi9a / I love music",
          "étudier (9ra / to study) : Ils étudient le français. — kay9raw lfrancais / They study French",
          "chercher (9alleb / to look for) : Je cherche la gare. — kan9alleb 3la la gare / I'm looking for the station",
          "écouter (sma3 / to listen) : Vous écoutez la radio ? — wach katsam3ou rradio? / Do you listen to the radio?",
        ],
      },
      {
        heading: "Petits pièges — attention",
        lines: [
          "Manger m3a nous: nous mangeons (zid e bach g tb9a douce) — machi nous mangons ❌",
          "Qbel voyelle, je → j' : j'habite, j'aime, j'étudie, j'écoute",
          "Les terminaisons -e, -es, -ent kaytsma3ou b7al b7al: je parle = tu parles = ils parlent (f ssout)",
        ],
      },
    ],
    table: {
      caption: "Parler au présent",
      rows: [
        ["je", "parle"],
        ["tu", "parles"],
        ["il / elle / on", "parle"],
        ["nous", "parlons"],
        ["vous", "parlez"],
        ["ils / elles", "parlent"],
      ],
    },
    questions: [
      {
        q: "Nous ___ à Marrakech. (habiter)",
        options: ["habitez", "habitons", "habitent"],
        answer: 1,
        whyDarija: "Nous kayakhoud -ons: nous habitons. Habitez dyal vous, habitent dyal ils/elles.",
        whyEn: "Nous takes -ons: nous habitons. Habitez goes with vous, habitent with ils/elles.",
      },
      {
        q: "Elle ___ dans un bureau. (travailler)",
        options: ["travailles", "travaillent", "travaille"],
        answer: 2,
        whyDarija: "Il/elle kayakhoud -e: elle travaille. Travailles dyal tu, travaillent dyal ils/elles.",
        whyEn: "Il/elle takes -e: elle travaille. Travailles goes with tu, travaillent with ils/elles.",
      },
      {
        q: "Vous ___ le match ce soir ? (regarder)",
        options: ["regardez", "regardons", "regarde"],
        answer: 0,
        whyDarija: "Vous kayakhoud -ez: vous regardez. Regardons dyal nous, regarde dyal je/il/elle.",
        whyEn: "Vous takes -ez: vous regardez. Regardons goes with nous, regarde with je/il/elle.",
      },
      {
        q: "Ils ___ du tajine. (manger)",
        options: ["mange", "mangent", "mangeons"],
        answer: 1,
        whyDarija: "Ils kayakhoud -ent: ils mangent. Mange dyal je/il/elle, mangeons dyal nous.",
        whyEn: "Ils takes -ent: ils mangent. Mange goes with je/il/elle, mangeons with nous.",
      },
      {
        q: "Tu ___ la musique ? (aimer)",
        options: ["aime", "aimez", "aimes"],
        answer: 2,
        whyDarija: "Tu kayakhoud -s: tu aimes. Aime dyal je/il/elle, aimez dyal vous.",
        whyEn: "Tu takes -s: tu aimes. Aime goes with je/il/elle, aimez with vous.",
      },
    ],
  },
  {
    id: "verbes-cles",
    titleFr: "Aller, faire, pouvoir, vouloir",
    titleDarija: "Aller, faire, pouvoir, vouloir: arba3a dyal les super-verbes",
    titleEn: "Aller, faire, pouvoir, vouloir",
    emoji: "🔑",
    introDarija:
      "Had arba3a ma kaytbadlouch b ttari9a l3adiya, walakin kaytsta3mlou kol nhar. Hfedhom, w ghadi tgol fin ghadi, chnou katdir, w chnou bghiti wla t9der tdir.",
    introEn:
      "These four don't follow the regular pattern, but they're used every single day. Learn them and you can say where you're going, what you're doing, and what you want or can do.",
    blocks: [
      {
        heading: "Aller — mcha / to go",
        lines: [
          "Je vais au travail. — ghadi l lkhedma / I'm going to work",
          "Tu vas où ? — fin ghadi? / Where are you going?",
          "Il va à l'école. / Elle va au marché. — huwa ghadi l lmdrasa / hiya ghadya l ssouk / He goes to school / She goes to the market",
          "Nous allons à la plage. — ghadi nmchiw l lbhar / We're going to the beach",
          "Vous allez bien ? — wach labas 3lik? / How are you? (lit. Are you going well?)",
          "Ils vont en France. — ghadi ymchiw l Fransa / They're going to France",
          "⚠️ Aller + infinitif = futur proche: Je vais manger. — ghadi nakoul / I'm going to eat",
        ],
      },
      {
        heading: "Faire — dar / to do, to make",
        lines: [
          "Je fais mes devoirs. — kandir les devoirs dyali / I'm doing my homework",
          "Tu fais quoi ? — chnou katdir? / What are you doing?",
          "Elle fait du thé. — katdir atay / She's making tea",
          "Nous faisons du sport. — kandirou sport / We do sport",
          "Vous faites la cuisine ? — wach katteybou? / Do you cook?",
          "Ils font un voyage. — kaydirou wahed ssafar / They're taking a trip",
          "⚠️ Attention: vous faites (machi vous faisez ❌) w ils font",
        ],
      },
      {
        heading: "Pouvoir — 9der / can, to be able to",
        lines: [
          "Je peux t'aider ? — wach n9der n3awnek? / Can I help you?",
          "Tu peux répéter, s'il te plaît ? — wach t9der t3awed, 3afak? / Can you repeat, please?",
          "Il peut venir demain. — y9der yji ghadda / He can come tomorrow",
          "Nous pouvons partir à huit heures. — n9edrou nmchiw m3a tmanya / We can leave at eight",
          "Vous pouvez parler plus lentement ? — wach t9edrou thedrou b chwiya? / Can you speak more slowly?",
          "Elles peuvent entrer. — y9edrou ydkhlou / They can come in",
        ],
      },
      {
        heading: "Vouloir — bgha / to want",
        lines: [
          "Je veux apprendre le français. — bghit nt3allem lfrancais / I want to learn French",
          "Tu veux un café ? — bghiti 9ahwa? / Do you want a coffee?",
          "Elle veut partir tôt. — bghat temchi bekri / She wants to leave early",
          "Nous voulons visiter Paris. — bghina nzourou Paris / We want to visit Paris",
          "Vous voulez quoi ? — chnou bghitou? / What do you want?",
          "Ils veulent rester ici. — bghaw yb9aw hna / They want to stay here",
          "💡 B politesse, gol je voudrais (bghit b ihtiram): Je voudrais un thé, s'il vous plaît. — bghit atay, 3afak / I'd like a tea, please",
        ],
      },
    ],
    table: {
      caption: "Les quatre verbes clés au présent",
      rows: [
        ["je", "vais · fais · peux · veux"],
        ["tu", "vas · fais · peux · veux"],
        ["il / elle / on", "va · fait · peut · veut"],
        ["nous", "allons · faisons · pouvons · voulons"],
        ["vous", "allez · faites · pouvez · voulez"],
        ["ils / elles", "vont · font · peuvent · veulent"],
      ],
    },
    questions: [
      {
        q: "Je ___ au marché avec ma mère. (aller)",
        options: ["vais", "vas", "va"],
        answer: 0,
        whyDarija: "Je + vais. Vas dyal tu, w va dyal il/elle.",
        whyEn: "Je + vais. Vas goes with tu, va with il/elle.",
      },
      {
        q: "Vous ___ du sport le week-end ? (faire)",
        options: ["faisons", "faites", "font"],
        answer: 1,
        whyDarija: "Vous + faites — hadi exception, machi faisez. Faisons dyal nous, font dyal ils/elles.",
        whyEn: "Vous + faites — it's an exception, not faisez. Faisons goes with nous, font with ils/elles.",
      },
      {
        q: "Elle ___ venir demain. (pouvoir)",
        options: ["peux", "pouvons", "peut"],
        answer: 2,
        whyDarija: "Il/elle + peut. Peux dyal je/tu, pouvons dyal nous.",
        whyEn: "Il/elle + peut. Peux goes with je/tu, pouvons with nous.",
      },
      {
        q: "Nous ___ visiter le Maroc. (vouloir)",
        options: ["voulons", "voulez", "veulent"],
        answer: 0,
        whyDarija: "Nous + voulons. Voulez dyal vous, veulent dyal ils/elles.",
        whyEn: "Nous + voulons. Voulez goes with vous, veulent with ils/elles.",
      },
      {
        q: "Ils ___ en France cet été. (aller)",
        options: ["allez", "vont", "allons"],
        answer: 1,
        whyDarija: "Ils/elles + vont. Allez dyal vous, allons dyal nous.",
        whyEn: "Ils/elles + vont. Allez goes with vous, allons with nous.",
      },
    ],
  },
  {
    id: "negation",
    titleFr: "La négation ne…pas",
    titleDarija: "La négation: kifach tgol «la, machi, ma...ch»",
    titleEn: "Negation: ne…pas",
    emoji: "🚫",
    introDarija:
      "F darija katgol «ma kanhederch», w f lfrancais kat7ot l'verbe bin ne w pas: je ne parle pas. Sahel! W ghadi tzid jamais, rien w personne bach tgol «abadan, walou, ta hed».",
    introEn:
      "In Darija you say “ma kanhederch”, and in French you put the verb between ne and pas: je ne parle pas. Easy! Plus jamais, rien and personne for “never, nothing, nobody”.",
    blocks: [
      {
        heading: "Ne…pas — l'base",
        lines: [
          "L'formule: sujet + ne + verbe + pas",
          "Je ne parle pas anglais. — ma kanhderch b lingliziya / I don't speak English",
          "Tu n'habites pas ici ? — wach ma sakench hna? / You don't live here?",
          "Elle n'est pas fatiguée. — hiya machi 3yana / She is not tired",
          "Nous ne travaillons pas le dimanche. — ma kankhedmouch nhar lhad / We don't work on Sundays",
          "Vous ne comprenez pas ? — wach ma fhemtouch? / You don't understand?",
          "Ils n'ont pas de voiture. — ma 3ndhomch tonobil / They don't have a car",
          "⚠️ Ne qbel voyelle kaywelli n' : je n'aime pas, il n'est pas, nous n'avons pas",
        ],
      },
      {
        heading: "Un/une/des kaywelliw de ba3d pas",
        lines: [
          "J'ai un frère. → Je n'ai pas de frère. — ma 3ndich khouya / I don't have a brother",
          "Elle boit du café. → Elle ne boit pas de café. — ma katchrebch l9ahwa / She doesn't drink coffee",
          "Ils ont des enfants. → Ils n'ont pas d'enfants. — ma 3ndhomch wlad / They don't have children",
          "⚠️ Walakin être kayba9a: Ce n'est pas un problème. — machi mouchkil / It's not a problem",
        ],
      },
      {
        heading: "Jamais, rien, personne, plus — zid l 9amou3",
        lines: [
          "ne…jamais = abadan / never : Je ne fume jamais. — ma kankmich abadan / I never smoke",
          "ne…rien = walou / nothing : Il ne mange rien. — ma kaykoul walou / He eats nothing",
          "ne…personne = ta hed / nobody : Je ne connais personne ici. — ma kan3raf ta hed hna / I don't know anyone here",
          "ne…plus = ma b9ach / no longer : Elle ne travaille plus ici. — ma b9atch katkhdem hna / She doesn't work here anymore",
          "💡 F l'hdra l'yawmiya, lfransawiyin kay7aydou ne: Je sais pas ! — ma 3raftch! / I don't know! (f l'kitaba, khalli ne)",
        ],
      },
    ],
    table: {
      caption: "Les négations utiles",
      rows: [
        ["ne…pas", "ma...ch · not"],
        ["ne…jamais", "abadan · never"],
        ["ne…rien", "walou · nothing"],
        ["ne…personne", "ta hed · nobody / anyone"],
        ["ne…plus", "ma b9ach · no longer"],
      ],
    },
    questions: [
      {
        q: "Je ___ parle ___ italien.",
        options: ["ne … pas", "pas … ne", "ne … jamais pas"],
        answer: 0,
        whyDarija: "L'verbe bin ne w pas: je ne parle pas. L'ordre l3aksi ghalat.",
        whyEn: "The verb goes between ne and pas: je ne parle pas. The reverse order is wrong.",
      },
      {
        q: "Elle ___ est pas à la maison.",
        options: ["ne", "n'", "pas"],
        answer: 1,
        whyDarija: "Est katbda b voyelle, donc ne kaywelli n' : elle n'est pas.",
        whyEn: "Est starts with a vowel, so ne becomes n': elle n'est pas.",
      },
      {
        q: "Ils n'ont pas ___ voiture.",
        options: ["une", "de", "la"],
        answer: 1,
        whyDarija: "Ba3d pas, une katwelli de: ils n'ont pas de voiture.",
        whyEn: "After pas, une becomes de: ils n'ont pas de voiture.",
      },
      {
        q: "Je ne fume ___ . (abadan / never)",
        options: ["rien", "personne", "jamais"],
        answer: 2,
        whyDarija: "Abadan hiya jamais: je ne fume jamais. Rien hiya walou, personne hiya ta hed.",
        whyEn: "“Never” is jamais: je ne fume jamais. Rien is nothing, personne is nobody.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Nous travaillons ne pas.", "Nous ne travaillons pas.", "Nous pas travaillons."],
        answer: 1,
        whyDarija: "Ne qbel l'verbe w pas ba3do: nous ne travaillons pas.",
        whyEn: "Ne before the verb and pas after it: nous ne travaillons pas.",
      },
    ],
  },
  {
    id: "questions",
    titleFr: "Poser des questions",
    titleDarija: "Poser des questions: kifach tsouwel b lfrancais",
    titleEn: "Asking questions",
    emoji: "❓",
    introDarija:
      "Tsouwel howa l'miftah dyal ay conversation. B est-ce que w les mots b7al où, quand, pourquoi, ghadi t9der tsouwel 3la kolchi — w l'jawb ghadi ykoun dayman mofid!",
    introEn:
      "Asking questions is the key to every conversation. With est-ce que and words like où, quand, pourquoi, you'll be able to ask about anything!",
    blocks: [
      {
        heading: "Est-ce que — tari9a sahela l ay sou2al",
        lines: [
          "L'formule: Est-ce que + phrase 3adiya + ?",
          "Est-ce que tu parles français ? — wach katheder b lfrancais? / Do you speak French?",
          "Est-ce qu'il habite à Tanger ? — wach huwa saken f Tanger? / Does he live in Tangier?",
          "Est-ce que vous avez l'heure ? — wach 3ndek lwa9t? / Do you have the time?",
          "⚠️ Est-ce que qbel voyelle kaywelli est-ce qu' : est-ce qu'elle, est-ce qu'on",
        ],
      },
      {
        heading: "Les mots de question — les mots dyal ssou2al",
        lines: [
          "où — fin / where : Où est la gare ? — fin kayna la gare? / Where is the station?",
          "quand — imta / when : Quand est-ce que tu pars ? — imta ghadi temchi? / When are you leaving?",
          "pourquoi — 3lach / why : Pourquoi tu apprends le français ? — 3lach kat3allem lfrancais? / Why are you learning French? (jawb b parce que: Parce que j'aime la France.)",
          "comment — kifach / how : Comment tu t'appelles ? — chnou smiytek? / What's your name? · Comment ça va ? — kifach dayr? / How are you?",
          "combien — ch7al / how much, how many : Ça coûte combien ? — ch7al taman dyalo? / How much does it cost? · Combien de frères tu as ? — ch7al 3ndek dyal lkhout? / How many brothers do you have?",
          "qui — chkoun / who : Qui est-ce ? — chkoun hada? / Who is it? · Tu cherches qui ? — chkoun kat9alleb 3lih? / Who are you looking for?",
          "quoi / que — chnou / what : Tu fais quoi ? — chnou katdir? / What are you doing? · Qu'est-ce que tu veux ? — chnou bghiti? / What do you want?",
        ],
      },
      {
        heading: "L'intonation — ssou2al b ssout ghir",
        lines: [
          "F l'hdra, ymken tgol phrase 3adiya w tzid ssoutek f llkher: Tu viens ? ↗ — wach ghadi tji? / Are you coming?",
          "Vous êtes marocain ? ↗ — wach nta maghribi? / Are you Moroccan?",
          "Hadi tari9a machhoura bzaf f l'hdra l'yawmiya, walakin f l'kitaba l'rasmiya sta3mel est-ce que",
          "Les réponses: Oui / Non / Peut-être — ih / la / ymken — yes / no / maybe",
        ],
      },
    ],
    table: {
      caption: "Les mots de question",
      rows: [
        ["où", "fin · where"],
        ["quand", "imta · when"],
        ["pourquoi", "3lach · why (→ parce que)"],
        ["comment", "kifach · how"],
        ["combien", "ch7al · how much / many"],
        ["qui", "chkoun · who"],
        ["quoi / qu'est-ce que", "chnou · what"],
      ],
    },
    questions: [
      {
        q: "___ est la gare, s'il vous plaît ?",
        options: ["Quand", "Où", "Pourquoi"],
        answer: 1,
        whyDarija: "Kat9alleb 3la blassa, donc où (fin). Quand hiya imta, pourquoi hiya 3lach.",
        whyEn: "You're asking about a place, so où (where). Quand is when, pourquoi is why.",
      },
      {
        q: "___ tu apprends le français ? — Parce que je veux travailler en France.",
        options: ["Comment", "Combien", "Pourquoi"],
        answer: 2,
        whyDarija: "L'jawb b parce que kayji ba3d pourquoi (3lach).",
        whyEn: "An answer with parce que (because) follows pourquoi (why).",
      },
      {
        q: "___ tu parles arabe ?",
        options: ["Est-ce que", "Qui", "Où"],
        answer: 0,
        whyDarija: "Sou2al oui/non kaytbda b est-ce que: est-ce que tu parles arabe ?",
        whyEn: "A yes/no question starts with est-ce que: est-ce que tu parles arabe ?",
      },
      {
        q: "Ça coûte ___ ?",
        options: ["qui", "combien", "quand"],
        answer: 1,
        whyDarija: "Taman = ch7al = combien. Qui hiya chkoun, quand hiya imta.",
        whyEn: "Price = how much = combien. Qui is who, quand is when.",
      },
      {
        q: "___ tu t'appelles ? — Je m'appelle Yasmine.",
        options: ["Où", "Comment", "Pourquoi"],
        answer: 1,
        whyDarija: "L'ism b comment: comment tu t'appelles ? (kifach smiytek?)",
        whyEn: "Names use comment: comment tu t'appelles ? (literally “how are you called?”)",
      },
    ],
  },
  {
    id: "adjectifs",
    titleFr: "Les adjectifs",
    titleDarija: "Les adjectifs: kbir, sghir, zwin... w kifach kaytbadlou",
    titleEn: "Adjectives",
    emoji: "🎨",
    introDarija:
      "L'adjectif kaytba3 l'ism: masculin, féminin, pluriel. Zid -e l féminin w -s l pluriel, w ghadi twassef kolchi — w les couleurs dayman ba3d l'ism!",
    introEn:
      "Adjectives agree with the noun: masculine, feminine, plural. Add -e for feminine and -s for plural, and you can describe anything — and colours always come after the noun!",
    blocks: [
      {
        heading: "L'accord — masculin, féminin, pluriel",
        lines: [
          "Masculin: un grand café — wahed lcafé kbir (café masculin!) / a big coffee",
          "Féminin = zid -e : une grande maison — wa7da ddar kbira / a big house",
          "Pluriel = zid -s : de grandes maisons — dyour kbar / big houses · des cafés chauds — 9ahwat skhan / hot coffees",
          "Ila l'adjectif kaytsala b -e deja, ma kaytzad walou l féminin: un livre rouge, une voiture rouge — ktab 7mer, tonobil 7amra / a red book, a red car",
          "Il est content. / Elle est contente. — huwa ferhan / hiya ferhana / He / She is happy",
          "Ils sont fatigués. / Elles sont fatiguées. — huma 3yanin / They are tired",
        ],
      },
      {
        heading: "Des adjectifs irréguliers — kaytbadlou b tari9a khassa",
        lines: [
          "beau → belle : un beau jardin, une belle ville — jarda zwina, mdina zwina / a beautiful garden, a beautiful city",
          "nouveau → nouvelle : un nouveau travail, une nouvelle maison — khedma jdida, dar jdida / a new job, a new house",
          "bon → bonne : un bon thé, une bonne idée — atay mzyan, fikra mzyana / a good tea, a good idea",
          "heureux → heureuse : il est heureux, elle est heureuse — huwa sa3id, hiya sa3ida / he / she is happy",
          "⚠️ Nationalités: marocain → marocaine, français → française, anglais → anglaise",
        ],
      },
      {
        heading: "La place — qbel wla ba3d l'ism?",
        lines: [
          "Ghaliban ba3d l'ism: une voiture rapide — tonobil sri3a / a fast car · un film intéressant — film mohim / an interesting film",
          "Walakin chi adjectifs sghar kayjiw qbel: grand, petit, beau, bon, mauvais, jeune, vieux, nouveau",
          "Un petit café — 9ahwa sghira / a small coffee · une jeune femme — bent chabba / a young woman · un bon restaurant — restaurant mzyan / a good restaurant",
          "Les couleurs dayman ba3d l'ism: une chemise bleue — 9amija zar9a / a blue shirt · des chaussures noires — sbabat k7al / black shoes",
          "💡 Astuce: «BAGS» qbel l'ism — Beauty, Age, Goodness, Size (beau, jeune, bon, grand)",
        ],
      },
    ],
    table: {
      caption: "L'accord des adjectifs",
      rows: [
        ["masculin singulier", "grand · petit · content"],
        ["féminin singulier (+e)", "grande · petite · contente"],
        ["masculin pluriel (+s)", "grands · petits · contents"],
        ["féminin pluriel (+es)", "grandes · petites · contentes"],
        ["irréguliers", "beau/belle · nouveau/nouvelle · bon/bonne"],
      ],
    },
    questions: [
      {
        q: "Une ___ maison près de la mer. (grand)",
        options: ["grand", "grande", "grands"],
        answer: 1,
        whyDarija: "Maison féminin singulier, donc grande b -e. Grands l pluriel masculin.",
        whyEn: "Maison is feminine singular, so grande with -e. Grands is masculine plural.",
      },
      {
        q: "Elles sont ___ aujourd'hui. (content)",
        options: ["content", "contente", "contentes"],
        answer: 2,
        whyDarija: "Elles féminin pluriel, donc contentes b -es.",
        whyEn: "Elles is feminine plural, so contentes with -es.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Une bleue chemise", "Une chemise bleue", "Un chemise bleue"],
        answer: 1,
        whyDarija: "Les couleurs ba3d l'ism: une chemise bleue. W chemise féminin, donc une machi un.",
        whyEn: "Colours come after the noun: une chemise bleue. And chemise is feminine, so une not un.",
      },
      {
        q: "C'est une ___ ville ! (beau)",
        options: ["beau", "belle", "beaux"],
        answer: 1,
        whyDarija: "Ville féminin, w beau kaywelli belle l féminin: une belle ville.",
        whyEn: "Ville is feminine, and beau becomes belle in the feminine: une belle ville.",
      },
      {
        q: "Il est ___ et sa sœur est marocaine. (marocain)",
        options: ["marocaine", "marocains", "marocain"],
        answer: 2,
        whyDarija: "Il masculin singulier, donc marocain bla -e w bla -s.",
        whyEn: "Il is masculine singular, so marocain with no -e and no -s.",
      },
    ],
  },
  {
    id: "prepositions",
    titleFr: "Prépositions de lieu",
    titleDarija: "Prépositions de lieu: fin kayna l7aja?",
    titleEn: "Prepositions of place",
    emoji: "📍",
    introDarija:
      "À, en, chez, dans, sur, sous... b had les mots sghar ghadi tgol fin nta, fin ghadi, w fin kayna ay 7aja. Mohimin bzaf l ssafar w l'hdra l'yawmiya!",
    introEn:
      "À, en, chez, dans, sur, sous... with these little words you can say where you are, where you're going, and where anything is. Essential for travel and everyday talk!",
    blocks: [
      {
        heading: "À, en, chez — fin ghadi / fin saken",
        lines: [
          "à + ville : Je vais à Casablanca. — ghadi l Casa / I'm going to Casablanca · J'habite à Rabat. — saken f Rabat / I live in Rabat",
          "en + pays féminin : Elle va en France. — ghadya l Fransa / She's going to France · en Espagne, en Italie, en Belgique",
          "au + pays masculin : Il va au Maroc. — ghadi l Maghrib / He's going to Morocco · au Canada, au Japon, au Portugal",
          "aux + pays pluriel : aux États-Unis — l Mirikan / to the United States",
          "chez + personne : Je vais chez mon ami. — ghadi 3nd sahbi / I'm going to my friend's · chez le médecin — 3nd ttib / at the doctor's · chez moi — 3ndi f ddar / at my place",
          "⚠️ À + le = au, à + les = aux : Je vais au marché. — ghadi l ssouk / I'm going to the market · Je parle aux étudiants. — kanhder m3a ttalaba / I'm speaking to the students",
        ],
      },
      {
        heading: "Dans, sur, sous, devant, derrière — fin kayna l7aja",
        lines: [
          "dans — dakhel / in, inside : Le chat est dans la maison. — l9at dakhel ddar / The cat is in the house",
          "sur — fou9 / on : Le livre est sur la table. — lktab fou9 tttabla / The book is on the table",
          "sous — ta7t / under : Les chaussures sont sous le lit. — ssbabat ta7t ssrir / The shoes are under the bed",
          "devant — qoddam / in front of : Il attend devant la gare. — kaytsenna qoddam la gare / He's waiting in front of the station",
          "derrière — mor / behind : Le jardin est derrière la maison. — ljarda mor ddar / The garden is behind the house",
          "à côté de — jnab / next to : La pharmacie est à côté de la banque. — la pharmacie jnab lbanka / The pharmacy is next to the bank",
        ],
      },
      {
        heading: "Près de, loin de, entre — l9orb w lbo3d",
        lines: [
          "près de — 9rib mn / near : J'habite près de l'université. — saken 9rib mn l'université / I live near the university",
          "loin de — b3id 3la / far from : L'aéroport est loin de la ville. — lmatar b3id 3la lmdina / The airport is far from the city",
          "entre — bin / between : Le café est entre la banque et la poste. — l9ahwa bin lbanka w la poste / The café is between the bank and the post office",
          "⚠️ De + le = du, de + les = des : près du marché — 9rib mn ssouk / near the market · loin des magasins — b3id 3la lma7allat / far from the shops",
        ],
      },
    ],
    table: {
      caption: "Prépositions de lieu",
      rows: [
        ["à + ville", "à Casablanca · to / in Casablanca"],
        ["en + pays féminin", "en France · to / in France"],
        ["au + pays masculin", "au Maroc · to / in Morocco"],
        ["chez + personne", "chez mon ami · at my friend's"],
        ["dans / sur / sous", "dakhel / fou9 / ta7t · in / on / under"],
        ["devant / derrière", "qoddam / mor · in front of / behind"],
        ["près de / loin de", "9rib mn / b3id 3la · near / far from"],
      ],
    },
    questions: [
      {
        q: "Je vais ___ Paris demain.",
        options: ["en", "à", "chez"],
        answer: 1,
        whyDarija: "Paris mdina, w les villes b à: à Paris. En l les pays féminin, chez l nnas.",
        whyEn: "Paris is a city, and cities take à: à Paris. En is for feminine countries, chez for people.",
      },
      {
        q: "Elle habite ___ France depuis deux ans.",
        options: ["au", "à", "en"],
        answer: 2,
        whyDarija: "France pays féminin, donc en France. Au l pays masculin b7al au Maroc.",
        whyEn: "France is a feminine country, so en France. Au is for masculine countries like au Maroc.",
      },
      {
        q: "Le livre est ___ la table. (fou9 / on)",
        options: ["sous", "sur", "dans"],
        answer: 1,
        whyDarija: "Fou9 hiya sur: sur la table. Sous hiya ta7t, dans hiya dakhel.",
        whyEn: "“On” is sur: sur la table. Sous is under, dans is inside.",
      },
      {
        q: "Ce soir, je mange ___ ma grand-mère.",
        options: ["chez", "en", "sur"],
        answer: 0,
        whyDarija: "3nd chi hed = chez + personne: chez ma grand-mère.",
        whyEn: "At someone's place = chez + person: chez ma grand-mère.",
      },
      {
        q: "L'hôtel est ___ la gare. (9rib mn / near)",
        options: ["loin de", "près de", "derrière de"],
        answer: 1,
        whyDarija: "9rib mn hiya près de. Loin de hiya b3id 3la, w derrière ma katakhoudch de.",
        whyEn: "“Near” is près de. Loin de is far from, and derrière doesn't take de.",
      },
    ],
  },
  {
    id: "futur-proche",
    titleFr: "Le futur proche",
    titleDarija: "Le futur proche: chnou ghadi tdir ghadda?",
    titleEn: "The near future (aller + infinitive)",
    emoji: "🚀",
    introDarija:
      "Bghiti tgol chnou ghadi tdir? Sahel bzaf: aller + verbe bla ma ytbaddel. Je vais manger = ghadi nakoul. Hadi hiya ttari9a li kaysta3mlouha lfransawiyin kol nhar!",
    introEn:
      "Want to say what you're going to do? Super easy: aller + the unchanged verb. Je vais manger = I'm going to eat. This is what French speakers use every day!",
    blocks: [
      {
        heading: "La formule — aller + infinitif",
        lines: [
          "L'formule: sujet + aller (au présent) + infinitif (l'verbe b -er / -ir / -re, bla tbaddel)",
          "Je vais manger. — ghadi nakoul / I'm going to eat",
          "Tu vas partir quand ? — imta ghadi temchi? / When are you going to leave?",
          "Il va travailler demain. / Elle va étudier ce soir. — huwa ghadi ykhdem ghadda / hiya ghadi t9ra had llila / He is going to work tomorrow / She is going to study tonight",
          "Nous allons visiter Agadir. — ghadi nzourou Agadir / We're going to visit Agadir",
          "Vous allez prendre le train ? — wach ghadi takhdou train? / Are you going to take the train?",
          "Ils vont jouer au football. — ghadi yl3bou koura / They're going to play football",
        ],
      },
      {
        heading: "Exemples de la vie — amtila mn l7ayat",
        lines: [
          "Ce week-end, je vais voir ma famille. — had l'week-end, ghadi nchouf 3a2ilti / This weekend, I'm going to see my family",
          "Demain, nous allons acheter une voiture. — ghadda, ghadi nchriw tonobil / Tomorrow, we're going to buy a car",
          "Elle va apprendre le français. — ghadi t3allem lfrancais / She's going to learn French",
          "Attention, il va pleuvoir ! — radd lbal, ghadi tti7 chta! / Watch out, it's going to rain!",
          "⚠️ Ghir aller kaytbaddel, l'verbe ttani kayba9a infinitif: je vais manger (machi je vais mange ❌)",
        ],
      },
      {
        heading: "La négation w les questions",
        lines: [
          "Négation: ne…pas 7awl aller ghir: Je ne vais pas travailler demain. — ma ghadi nkhdemch ghadda / I'm not going to work tomorrow",
          "Il ne va pas venir. — ma ghadi yjich / He's not going to come",
          "Question: Est-ce que tu vas venir ? — wach ghadi tji? / Are you going to come?",
          "Qu'est-ce que tu vas faire ce soir ? — chnou ghadi tdir had llila? / What are you going to do tonight?",
          "💡 Les mots dyal lwa9t: demain (ghadda), ce soir (had llila), bientôt (9rib), la semaine prochaine (ssimana jjaya)",
        ],
      },
    ],
    table: {
      caption: "Futur proche = aller + infinitif",
      rows: [
        ["je vais", "+ manger · partir · étudier..."],
        ["tu vas", "+ manger · partir · étudier..."],
        ["il / elle va", "+ manger · partir · étudier..."],
        ["nous allons", "+ manger · partir · étudier..."],
        ["vous allez", "+ manger · partir · étudier..."],
        ["ils / elles vont", "+ manger · partir · étudier..."],
      ],
    },
    questions: [
      {
        q: "Demain, je ___ travailler tôt.",
        options: ["vais", "vas", "va"],
        answer: 0,
        whyDarija: "Je + vais, w ba3dha l'infinitif travailler: je vais travailler.",
        whyEn: "Je + vais, then the infinitive travailler: je vais travailler.",
      },
      {
        q: "Nous ___ visiter Fès la semaine prochaine.",
        options: ["allez", "allons", "vont"],
        answer: 1,
        whyDarija: "Nous + allons: nous allons visiter. Allez dyal vous, vont dyal ils/elles.",
        whyEn: "Nous + allons: nous allons visiter. Allez goes with vous, vont with ils/elles.",
      },
      {
        q: "Elle va ___ le français. (apprendre)",
        options: ["apprend", "apprends", "apprendre"],
        answer: 2,
        whyDarija: "Ba3d aller, l'verbe kayba9a infinitif: elle va apprendre. Apprend hiya forme dyal il/elle au présent.",
        whyEn: "After aller, the verb stays in the infinitive: elle va apprendre. Apprend is the present-tense il/elle form.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Je ne vais pas venir.", "Je vais ne pas venir.", "Je ne vais venir pas."],
        answer: 0,
        whyDarija: "Ne…pas kay7awtou aller ghir: je ne vais pas venir, w l'infinitif kayji ba3d.",
        whyEn: "Ne…pas wraps around aller only: je ne vais pas venir, with the infinitive after.",
      },
      {
        q: "Ils ___ jouer au football ce soir.",
        options: ["allez", "allons", "vont"],
        answer: 2,
        whyDarija: "Ils/elles + vont: ils vont jouer. Allez dyal vous, allons dyal nous.",
        whyEn: "Ils/elles + vont: ils vont jouer. Allez goes with vous, allons with nous.",
      },
    ],
  },
  {
    id: "passe-compose",
    titleFr: "Le passé composé",
    titleDarija: "Passé composé: hder 3la chnou w9e3 w sala",
    titleEn: "The passé composé (completed past)",
    emoji: "⏪",
    introDarija:
      "Passé composé howa lwa9t li ghadi tsta3mlo bzaf bach tgol chnou derti lbarh wla had ssbah: klit, mchit, khdemt. Kaytkawwen mn joj ajzae: avoir wla être f présent + participe passé.",
    introEn:
      "The passé composé is the past tense you will use most to say what you did yesterday or this morning: I ate, I went, I worked. It has two parts: avoir or être in the present + a past participle.",
    blocks: [
      {
        heading: "La formule — l9a3ida",
        lines: [
          "avoir / être (présent) + participe passé — l'auxiliaire kaytbeddel, l'participe kayba9a",
          "J'ai mangé. — klit / I ate · Tu as travaillé. — khdemti / You worked",
          "Nous avons regardé un film. — tferrejna f film / We watched a film",
          "Elle est arrivée à huit heures. — wslat m3a tmanya / She arrived at eight",
          "Hier, j'ai envoyé mon CV. — lbarh siftt CV dyali / Yesterday, I sent my CV",
          "⚠️ Ghalta: ma tgolch «je mangé» — khassek dima l'auxiliaire: j'ai mangé",
        ],
      },
      {
        heading: "Participes réguliers — -é, -i, -u",
        lines: [
          "-er → -é : parler → parlé, manger → mangé, travailler → travaillé",
          "-ir → -i (bzaf dyalhom): finir → fini, partir → parti, dormir → dormi",
          "-re → -u (bzaf dyalhom): vendre → vendu, attendre → attendu, répondre → répondu",
          "J'ai fini le travail. — salit lkhedma / I finished the work",
          "Il a attendu le bus. — tsennna l'bus / He waited for the bus",
        ],
      },
      {
        heading: "Participes irréguliers — khassek thfedhom",
        lines: [
          "avoir → eu · être → été · faire → fait · prendre → pris · voir → vu",
          "venir → venu · pouvoir → pu · vouloir → voulu · devoir → dû · savoir → su",
          "dire → dit · mettre → mis · ouvrir → ouvert · écrire → écrit · lire → lu · boire → bu",
          "J'ai fait les courses. — dert les courses / I did the shopping",
          "Tu as pris le train ? — wach khditi train? / Did you take the train?",
          "J'ai vu Khaoula hier. — cheft Khaoula lbarh / I saw Khaoula yesterday",
        ],
      },
    ],
    table: {
      caption: "Passé composé: exemples",
      rows: [
        ["j'ai / tu as / il a", "mangé, fini, vendu, fait, pris"],
        ["nous avons / vous avez / ils ont", "mangé, fini, vendu, fait, pris"],
        ["je suis / tu es / il est", "allé, venu, arrivé, parti"],
        ["nous sommes / vous êtes / ils sont", "allés, venus, arrivés, partis"],
      ],
    },
    questions: [
      {
        q: "Hier, je ___ mangé avec ma famille.",
        options: ["suis", "ai", "est"],
        answer: 1,
        whyDarija: "Manger kaykhod avoir: j'ai mangé.",
        whyEn: "Manger takes avoir: j'ai mangé.",
      },
      {
        q: "Quel est le participe passé de finir ?",
        options: ["finé", "finu", "fini"],
        answer: 2,
        whyDarija: "Bzaf dyal verbes -ir kaywelliw -i: finir → fini.",
        whyEn: "Many -ir verbs become -i: finir → fini.",
      },
      {
        q: "Nous avons ___ le bus pendant vingt minutes.",
        options: ["attendu", "attendé", "attendre"],
        answer: 0,
        whyDarija: "Attendre (-re) kaywelli attendu b -u.",
        whyEn: "Attendre (-re) becomes attendu with -u.",
      },
      {
        q: "Elle a ___ un café ce matin.",
        options: ["boire", "bu", "boit"],
        answer: 1,
        whyDarija: "Boire participe dyalo irrégulier: bu. Elle a bu un café.",
        whyEn: "Boire has an irregular participle: bu. Elle a bu un café.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["J'ai allé au marché.", "Je allé au marché.", "Je suis allé au marché."],
        answer: 2,
        whyDarija: "Aller kaykhod être: je suis allé. W khassek dima auxiliaire.",
        whyEn: "Aller takes être: je suis allé. You always need an auxiliary.",
      },
    ],
  },
  {
    id: "avoir-ou-etre",
    titleFr: "Avoir ou être ?",
    titleDarija: "Avoir wla être? Kifach tkhtar l'auxiliaire",
    titleEn: "Avoir or être? Choosing the auxiliary",
    emoji: "🤔",
    introDarija:
      "Agleb lverbes kaykhdou avoir. Ghir wahed llista sghira dyal verbes dyal lharaka w tbdel lhal kaykhdou être — w m3a être, l'participe kaytbeddel 3la hsab chkoun: allé, allée, allés, allées.",
    introEn:
      "Most verbs take avoir. Only a small list of movement and change-of-state verbs takes être — and with être, the participle agrees with the subject: allé, allée, allés, allées.",
    blocks: [
      {
        heading: "Les verbes avec être — llista li khassek thfed",
        lines: [
          "aller, venir, arriver, partir, entrer, sortir, monter, descendre",
          "rester, tomber, retourner, passer, naître, mourir (+ verbes réfléchis: se lever…)",
          "Je suis allé à Paris. — mchit l Paris / I went to Paris",
          "Elle est partie tôt. — mchat bekri / She left early",
          "Nous sommes restés à la maison. — b9ina f ddar / We stayed at home",
          "💡 Fker f «dkhol w khroj, tla3 w nzel, wsal w mcha»: haraka wla tbdel hal",
        ],
      },
      {
        heading: "L'accord avec être — l'participe kaytbeddel",
        lines: [
          "Il est allé. — huwa mcha / He went (masculin singulier: allé)",
          "Elle est allée. — hiya mchat / She went (féminin: + e → allée)",
          "Ils sont allés. — huma mchaw / They went (masculin pluriel: + s → allés)",
          "Elles sont allées. — huma (bnat) mchaw / They went (féminin pluriel: + es)",
          "⚠️ M3a avoir, ma kaynch accord m3a sujet: Elle a mangé. (machi mangée)",
        ],
      },
      {
        heading: "Les autres verbes: avoir — laghlebiya",
        lines: [
          "J'ai travaillé, j'ai mangé, j'ai dormi, j'ai lu, j'ai acheté…",
          "Même être w avoir b nafshom kaykhdou avoir: J'ai été malade. — kent mrid / I was ill",
          "J'ai eu un problème. — kan 3ndi mochkil / I had a problem",
          "⚠️ Passer/monter/descendre/sortir m3a objet kaywelliw b avoir: J'ai passé un bon week-end. — dowwezt week-end zwin / I had a good weekend",
        ],
      },
    ],
    table: {
      caption: "Être ou avoir au passé composé",
      rows: [
        ["être", "aller, venir, arriver, partir, entrer, sortir, monter, descendre, rester, tomber, retourner, passer, naître, mourir"],
        ["avoir", "tous les autres verbes (manger, travailler, faire, prendre, voir…)"],
        ["accord", "être: allé / allée / allés / allées · avoir: pas d'accord avec le sujet"],
      ],
    },
    questions: [
      {
        q: "Elle ___ arrivée en retard.",
        options: ["a", "est", "ai"],
        answer: 1,
        whyDarija: "Arriver mn lista dyal être: elle est arrivée, b accord féminin.",
        whyEn: "Arriver is on the être list: elle est arrivée, with feminine agreement.",
      },
      {
        q: "Ils sont ___ au cinéma hier soir.",
        options: ["allé", "allée", "allés"],
        answer: 2,
        whyDarija: "Ils = masculin pluriel, donc allés b s.",
        whyEn: "Ils is masculine plural, so allés with an s.",
      },
      {
        q: "J'___ travaillé toute la journée.",
        options: ["ai", "suis", "est"],
        answer: 0,
        whyDarija: "Travailler machi mn lista dyal être, kaykhod avoir: j'ai travaillé.",
        whyEn: "Travailler is not on the être list, it takes avoir: j'ai travaillé.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Elle a partie tôt.", "Elle est partie tôt.", "Elle est parti tôt."],
        answer: 1,
        whyDarija: "Partir b être, w elle → partie b e dyal féminin.",
        whyEn: "Partir takes être, and elle → partie with the feminine e.",
      },
      {
        q: "Nous ___ restés à la maison dimanche.",
        options: ["avons", "êtes", "sommes"],
        answer: 2,
        whyDarija: "Rester b être, w nous + sommes: nous sommes restés.",
        whyEn: "Rester takes être, and nous + sommes: nous sommes restés.",
      },
    ],
  },
  {
    id: "futur-simple",
    titleFr: "Le futur simple",
    titleDarija: "Futur simple: ghadi + verbe, walakin b kelma wa7da",
    titleEn: "The future simple",
    emoji: "🔮",
    introDarija:
      "Futur proche (je vais manger) sahla w katsta3mel bzaf f l'oral. Futur simple (je mangerai) ghadi tel9ah f lktaba, les annonces, w lhadra rrasmiya — w ymken tsta3mlo nta tani. L9a3ida sahla: infinitif + terminaisons dyal avoir.",
    introEn:
      "The near future (je vais manger) is easy and very common in speech. The future simple (je mangerai) appears in writing, announcements and formal speech — and you can use it too. The rule is easy: infinitive + avoir-like endings.",
    blocks: [
      {
        heading: "La formule — infinitif + -ai, -as, -a, -ons, -ez, -ont",
        lines: [
          "parler → je parlerai, tu parleras, il parlera — ghadi nehder, ghadi tehder… / I will speak…",
          "nous parlerons, vous parlerez, ils parleront",
          "Demain, je travaillerai à l'hôtel. — ghdda ghadi nekhdem f l'hôtel / Tomorrow, I will work at the hotel",
          "Verbes -re: 7iyed l e lkher: prendre → je prendrai, attendre → j'attendrai",
          "⚠️ Terminaisons kaychbhou l avoir: ai, as, a, ons, ez, ont (bla av-)",
        ],
      },
      {
        heading: "Stems irréguliers — l'bidaya katbeddel",
        lines: [
          "être → ser- : je serai · avoir → aur- : j'aurai · aller → ir- : j'irai",
          "faire → fer- : je ferai · pouvoir → pourr- : je pourrai · vouloir → voudr- : je voudrai",
          "venir → viendr- : je viendrai · voir → verr- : je verrai · savoir → saur- : je saurai",
          "devoir → devr- : je devrai · acheter → achèter- : j'achèterai",
          "L'année prochaine, je serai en France. — l3am jay ghadi nkoun f Fransa / Next year, I will be in France",
          "Tu pourras m'aider demain ? — wach ghadi t9der t3awenni ghdda? / Will you be able to help me tomorrow?",
        ],
      },
      {
        heading: "Futur simple ou futur proche ?",
        lines: [
          "Futur proche (aller + infinitif): 9rib w akid — Je vais partir maintenant. / I'm leaving now",
          "Futur simple: b3id, rasmi, wla wa3d — Je te téléphonerai demain. / I will call you tomorrow",
          "F l'oral dyal kol nhar, jojhom m9boulin; futur proche howa lakhtar",
          "Quand tu arriveras, appelle-moi. — melli ghadi twsal, 3iyet liya / When you arrive, call me (ba3d quand, futur!)",
        ],
      },
    ],
    table: {
      caption: "Futur simple: terminaisons + stems irréguliers",
      rows: [
        ["je / tu / il", "-ai / -as / -a"],
        ["nous / vous / ils", "-ons / -ez / -ont"],
        ["irréguliers", "ser-, aur-, ir-, fer-, pourr-, voudr-, viendr-, verr-, saur-, devr-"],
      ],
    },
    questions: [
      {
        q: "Demain, nous ___ à la plage.",
        options: ["irons", "allons", "iront"],
        answer: 0,
        whyDarija: "Aller stem dyalo ir-, w nous + -ons: nous irons.",
        whyEn: "Aller has the stem ir-, and nous takes -ons: nous irons.",
      },
      {
        q: "Je ___ en retard demain, désolé.",
        options: ["suis", "serai", "êtreai"],
        answer: 1,
        whyDarija: "Être stem irrégulier ser-: je serai. «Êtreai» ma kaynach.",
        whyEn: "Être has the irregular stem ser-: je serai. “Êtreai” does not exist.",
      },
      {
        q: "Tu ___ m'aider la semaine prochaine ?",
        options: ["pourras", "pouvoiras", "peux"],
        answer: 0,
        whyDarija: "Pouvoir → pourr- + -as: tu pourras.",
        whyEn: "Pouvoir → pourr- + -as: tu pourras.",
      },
      {
        q: "Ils ___ le travail vendredi.",
        options: ["finira", "finiront", "finirons"],
        answer: 1,
        whyDarija: "Ils + -ont: ils finiront. Finira dyal il, finirons dyal nous.",
        whyEn: "Ils takes -ont: ils finiront. Finira is for il, finirons for nous.",
      },
      {
        q: "J'___ un nouveau téléphone le mois prochain.",
        options: ["acheterai", "achèterai", "achète"],
        answer: 1,
        whyDarija: "Acheter stem dyalo achèter- (b è): j'achèterai.",
        whyEn: "Acheter has the stem achèter- (with è): j'achèterai.",
      },
    ],
  },
  {
    id: "imparfait",
    titleFr: "L'imparfait",
    titleDarija: "Imparfait: l3adat, lwasf, w chnou kan kayw9e3",
    titleEn: "The imparfait (habits & descriptions in the past)",
    emoji: "🕰️",
    introDarija:
      "Imparfait howa lwa9t dyal «kent kan...»: l3adat f lmadi, lwasf, w lhalat. Passé composé kaygol chnou w9e3 w sala; imparfait kaygol kifach kan lhal wla chnou kan kayt3awed.",
    introEn:
      "The imparfait is the “I used to / I was …ing” tense: past habits, descriptions and states. The passé composé says what happened and finished; the imparfait says how things were or what kept happening.",
    blocks: [
      {
        heading: "La formule — stem dyal nous + -ais, -ais, -ait, -ions, -iez, -aient",
        lines: [
          "Khod nous f présent, 7iyed -ons: nous parlons → parl- → je parlais",
          "je parlais, tu parlais, il parlait, nous parlions, vous parliez, ils parlaient",
          "nous finissons → finiss- : je finissais · nous mangeons → mange- : je mangeais (nous mangions)",
          "⚠️ Exception wa7da: être → ét- : j'étais, tu étais, il était, nous étions, vous étiez, ils étaient",
          "Quand j'étais petit, j'habitais à Fès. — melli kent sghir, kent saken f Fès / When I was little, I lived in Fès",
        ],
      },
      {
        heading: "Imta tsta3mel imparfait ?",
        lines: [
          "L3adat (dima, kol nhar): Tous les jours, je prenais le bus. — kol nhar kent kankhod l'bus / Every day, I took the bus",
          "Lwasf w lhalat: Il faisait froid et j'étais fatigué. — kan lbard w kent 3yan / It was cold and I was tired",
          "Lwa9t w l3mer: J'avais dix ans. — kan 3ndi 10 snin / I was ten years old",
          "Chnou kan kayw9e3 f nafs lwa9t: Je dormais quand tu as appelé. — kent na3s melli 3iyetti / I was sleeping when you called",
        ],
      },
      {
        heading: "Imparfait vs passé composé — timeline",
        lines: [
          "Imparfait = lkhalfiya (background) ~~~~ · Passé composé = lhadath li w9e3 • ",
          "Je marchais dans la rue quand j'ai vu Khaoula. — kent kantmcha (~~~~) melli cheft Khaoula (•) / I was walking when I saw Khaoula",
          "Hier, il pleuvait (~~~~), alors je suis resté à la maison (•). — lbarh kant chta, donc b9it f ddar / Yesterday it was raining, so I stayed home",
          "D'habitude je me levais à six heures, mais hier je me suis levé à neuf heures. — l3ada vs nhar wahed b dabt / Usually… but yesterday (one time)…",
        ],
      },
    ],
    table: {
      caption: "Imparfait: terminaisons",
      rows: [
        ["je / tu / il", "-ais / -ais / -ait (je parlais, il parlait)"],
        ["nous / vous / ils", "-ions / -iez / -aient (nous parlions, ils parlaient)"],
        ["être (exception)", "j'étais, tu étais, il était, nous étions, vous étiez, ils étaient"],
      ],
    },
    questions: [
      {
        q: "Quand j'étais enfant, je ___ au football tous les jours.",
        options: ["jouais", "ai joué", "jouerai"],
        answer: 0,
        whyDarija: "«Tous les jours» = 3ada f lmadi, donc imparfait: je jouais.",
        whyEn: "“Tous les jours” = a past habit, so imparfait: je jouais.",
      },
      {
        q: "Nous ___ à Casablanca avant. (habiter)",
        options: ["habitions", "habitons", "habiterons"],
        answer: 0,
        whyDarija: "Nous f imparfait + -ions: nous habitions.",
        whyEn: "Nous in the imparfait takes -ions: nous habitions.",
      },
      {
        q: "Il ___ froid hier soir.",
        options: ["a fait", "faisait", "fera"],
        answer: 1,
        whyDarija: "Lwasf dyal ljaw f lmadi b imparfait: il faisait froid.",
        whyEn: "Describing past weather uses the imparfait: il faisait froid.",
      },
      {
        q: "Je dormais quand le téléphone ___.",
        options: ["sonnait toujours", "a sonné", "sonnera"],
        answer: 1,
        whyDarija: "Lhadath li 9ta3 lkhalfiya b passé composé: le téléphone a sonné.",
        whyEn: "The event interrupting the background uses passé composé: le téléphone a sonné.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["J'étais fatigué hier.", "Je étais fatigué hier.", "J'ai été fatigué tous les jours."],
        answer: 0,
        whyDarija: "Être f imparfait: j'étais. W lhalat b imparfait, machi passé composé m3a «tous les jours».",
        whyEn: "Être in the imparfait: j'étais. States take the imparfait, not passé composé with “tous les jours”.",
      },
    ],
  },
  {
    id: "verbes-irreguliers",
    titleFr: "Les verbes irréguliers au présent",
    titleDarija: "Verbes irréguliers: li kaytsta3mlou bzaf, patterns dyalhom",
    titleEn: "Irregular verbs in the present",
    emoji: "🧩",
    introDarija:
      "Verbes li kaytsta3mlou kter f lfrancais huma b dabt li irréguliers: être, avoir, aller, faire, pouvoir... Ma tkhafch: 3ndhom patterns kayt3awdou, w ghadi thfedhom b l'isti3mal kol nhar.",
    introEn:
      "The most-used French verbs are exactly the irregular ones: être, avoir, aller, faire, pouvoir… Don't worry: they share repeating patterns, and daily use will fix them in memory.",
    blocks: [
      {
        heading: "Les patterns — chnou kayt3awed",
        lines: [
          "je/tu kaytsalaw b -s wla -x: je fais, tu fais · je peux, tu peux · je veux, tu veux",
          "il kaytsala b -t (wla -d): il fait, il peut, il veut, il prend, il vient",
          "nous/vous kayba9aw 9rab l'infinitif: nous faisons, vous faites ⚠️ (machi «faisez»)",
          "ils 3ndhom stem akhor bzaf dyal lmerat: ils font, ils peuvent, ils veulent, ils viennent",
          "⚠️ Vous faites, vous dites, vous êtes: tlatat exceptions m3a vous",
        ],
      },
      {
        heading: "Les verbes clés — l'lista",
        lines: [
          "être: je suis, tu es, il est, nous sommes, vous êtes, ils sont — koun / to be",
          "avoir: j'ai, tu as, il a, nous avons, vous avez, ils ont — 3ndi / to have",
          "aller: je vais, tu vas, il va, nous allons, vous allez, ils vont — mcha / to go",
          "faire: je fais, tu fais, il fait, nous faisons, vous faites, ils font — dar / to do, make",
          "pouvoir: je peux, tu peux, il peut, nous pouvons, vous pouvez, ils peuvent — 9der / can",
          "vouloir: je veux, tu veux, il veut, nous voulons, vous voulez, ils veulent — bgha / to want",
          "devoir: je dois, tu dois, il doit, nous devons, vous devez, ils doivent — khassni / must",
          "savoir: je sais, tu sais, il sait, nous savons, vous savez, ils savent — 3ref / to know (fact)",
        ],
      },
      {
        heading: "Venir & prendre — joj patterns mohimmin",
        lines: [
          "venir: je viens, tu viens, il vient, nous venons, vous venez, ils viennent — ja / to come",
          "prendre: je prends, tu prends, il prend, nous prenons, vous prenez, ils prennent — khda / to take",
          "Comprendre w apprendre bhal prendre: je comprends, ils comprennent",
          "Je dois partir, je ne peux pas rester. — khassni nmchi, ma n9derch nb9a / I must leave, I can't stay",
          "Tu sais où est la gare ? — wach 3aref fin kayna la gare? / Do you know where the station is?",
        ],
      },
    ],
    table: {
      caption: "Patterns dyal présent irrégulier",
      rows: [
        ["je / tu", "-s ou -x : je fais, tu peux, je veux, je viens"],
        ["il / elle", "-t (ou -d) : il fait, il peut, il prend"],
        ["nous / vous", "nous faisons / vous faites ⚠️, nous pouvons / vous pouvez"],
        ["ils / elles", "stem jdid : ils font, ils peuvent, ils viennent, ils prennent"],
      ],
    },
    questions: [
      {
        q: "Vous ___ du sport le dimanche ? (faire)",
        options: ["faisez", "faites", "font"],
        answer: 1,
        whyDarija: "Vous faites exception: machi «faisez». Font dyal ils.",
        whyEn: "Vous faites is an exception: never “faisez”. Font goes with ils.",
      },
      {
        q: "Ils ___ venir demain. (pouvoir)",
        options: ["peut", "pouvons", "peuvent"],
        answer: 2,
        whyDarija: "Ils + peuvent. Peut dyal il, pouvons dyal nous.",
        whyEn: "Ils + peuvent. Peut goes with il, pouvons with nous.",
      },
      {
        q: "Je ___ partir maintenant, il est tard. (devoir)",
        options: ["dois", "doit", "devons"],
        answer: 0,
        whyDarija: "Je + dois: je dois partir = khassni nmchi.",
        whyEn: "Je + dois: je dois partir = I must leave.",
      },
      {
        q: "Nous ___ de Rabat. (venir)",
        options: ["viens", "venons", "viennent"],
        answer: 1,
        whyDarija: "Nous + venons. Viens dyal je/tu, viennent dyal ils.",
        whyEn: "Nous + venons. Viens goes with je/tu, viennent with ils.",
      },
      {
        q: "Tu ___ le bus ou le métro ? (prendre)",
        options: ["prend", "prenons", "prends"],
        answer: 2,
        whyDarija: "Tu + prends b s. Prend dyal il (bla s), prenons dyal nous.",
        whyEn: "Tu + prends with s. Prend is for il (no s), prenons for nous.",
      },
    ],
  },
  {
    id: "possessifs",
    titleFr: "Les possessifs",
    titleDarija: "Possessifs: dyali, dyalek, dyalo... mon, ton, son",
    titleEn: "Possessive adjectives (my, your, his…)",
    emoji: "🎒",
    introDarija:
      "Mon, ma, mes kay3niw «dyali», walakin kaytbeddlou 3la hsab lkelma li ba3dhom (masculin/féminin/pluriel), machi 3la hsab chkoun nta. Hadi hiya lfikra li khassek tchedha.",
    introEn:
      "Mon, ma, mes all mean “my”, but they change according to the noun after them (masculine/feminine/plural), not according to who you are. That is the key idea.",
    blocks: [
      {
        heading: "La liste — mon/ma/mes, ton/ta/tes…",
        lines: [
          "mon livre, ma voiture, mes amis — ktabi, tonobilti, shabbi / my book, my car, my friends",
          "ton livre, ta voiture, tes amis — ktabek, tonobiltek, shabbek / your book… (tu)",
          "son livre, sa voiture, ses amis — ktabo/ktabha, tonobilto/tonobiltha / his or her book…",
          "notre maison, nos enfants — darna, wladna / our house, our children",
          "votre maison, vos enfants — darkom / dark b ihtiram / your house, your children",
          "leur maison, leurs enfants — darhom, wladhom / their house, their children",
        ],
      },
      {
        heading: "⚠️ Pièges — son/sa w mon amie",
        lines: [
          "Son/sa kaytbeddel 3la hsab l'objet, machi lmalik: Marie et son frère (frère masculin → son)",
          "Karim et sa sœur (sœur féminin → sa) — donc son ymken ykoun dyal bent!",
          "Qbel voyelle, ma/ta/sa kaywelliw mon/ton/son: mon amie (machi ma amie), ton école, son histoire",
          "Mon amie Khaoula habite à Paris. — sahbti Khaoula sakna f Paris / My friend Khaoula lives in Paris",
          "Notre/votre ma kaytbeddlouch m3a féminin: notre maison, votre voiture",
          "Leur (singulier) vs leurs (pluriel): leur enfant, leurs enfants",
        ],
      },
      {
        heading: "Exemples dyal kol nhar",
        lines: [
          "C'est mon téléphone. — hada téléphone dyali / This is my phone",
          "Où sont tes clés ? — fin huma swartek? / Where are your keys?",
          "Elle cherche son sac. — kat9elleb 3la sac dyalha / She's looking for her bag",
          "Nos parents habitent au Maroc. — walidina saknin f lMaghrib / Our parents live in Morocco",
          "Leurs enfants vont à l'école. — wladhom kaymchiw l l'école / Their children go to school",
        ],
      },
    ],
    table: {
      caption: "Les possessifs",
      rows: [
        ["je (dyali)", "mon / ma / mes"],
        ["tu (dyalek)", "ton / ta / tes"],
        ["il/elle (dyalo/dyalha)", "son / sa / ses"],
        ["nous (dyalna)", "notre / notre / nos"],
        ["vous (dyalkom)", "votre / votre / vos"],
        ["ils/elles (dyalhom)", "leur / leur / leurs"],
      ],
    },
    questions: [
      {
        q: "C'est ___ voiture. (dyali, voiture féminin)",
        options: ["mon", "ma", "mes"],
        answer: 1,
        whyDarija: "Voiture féminin singulier, donc ma voiture.",
        whyEn: "Voiture is feminine singular, so ma voiture.",
      },
      {
        q: "___ amie s'appelle Khaoula. (dyali)",
        options: ["Ma", "Mes", "Mon"],
        answer: 2,
        whyDarija: "Amie katbda b voyelle, donc mon amie wla ma amie ❌.",
        whyEn: "Amie starts with a vowel, so mon amie, never ma amie.",
      },
      {
        q: "Marie cherche ___ frère. (dyalha)",
        options: ["sa", "son", "ses"],
        answer: 1,
        whyDarija: "Frère masculin, donc son frère — wakha lmalika bent.",
        whyEn: "Frère is masculine, so son frère — even though the owner is a girl.",
      },
      {
        q: "___ enfants sont à l'école. (dyalhom, pluriel)",
        options: ["Leur", "Leurs", "Nos"],
        answer: 1,
        whyDarija: "Enfants pluriel, donc leurs enfants b s.",
        whyEn: "Enfants is plural, so leurs enfants with an s.",
      },
      {
        q: "Où est ___ maison ? (dyalkom)",
        options: ["votre", "vos", "ton"],
        answer: 0,
        whyDarija: "Maison singulier m3a vous: votre maison. Vos l pluriel.",
        whyEn: "Singular maison with vous: votre maison. Vos is for plurals.",
      },
    ],
  },
  {
    id: "partitif-quantites",
    titleFr: "Le partitif & les quantités",
    titleDarija: "Du, de la, des: chouia mn chi haja + les quantités",
    titleEn: "The partitive & quantities (some, a kilo of…)",
    emoji: "🥖",
    introDarija:
      "Melli katbghi «chouia mn» chi haja ma katthsebch (lma, lkhoubz, l9ahwa), lfrancais kaysta3mel du / de la / de l' / des. W m3a les quantités (kilo, bzaf, chouia) kaywelli ghir de.",
    introEn:
      "When you want “some” of something uncountable (water, bread, coffee), French uses du / de la / de l' / des. After quantities (a kilo, a lot, a little) it becomes simply de.",
    blocks: [
      {
        heading: "Du, de la, de l', des — chouia mn…",
        lines: [
          "du pain, du café, du lait — chouia d lkhoubz / l9ahwa / lhlib (masculin)",
          "de la salade, de la viande — chouia d salade / lhem (féminin)",
          "de l'eau, de l'huile — chouia d lma / zit (qbel voyelle)",
          "des légumes, des fruits — khodra, fawakih (pluriel)",
          "Je voudrais du pain et de l'eau, s'il vous plaît. — bghit lkhoubz w lma, 3afak / I'd like some bread and water, please",
          "⚠️ F lfrancais ma ymkench tgol ghir «je veux pain» — khassek du/de la/des",
        ],
      },
      {
        heading: "Négation w quantités → de",
        lines: [
          "Ba3d ne…pas: Je ne mange pas de viande. — ma kankolch lhem / I don't eat meat",
          "Il n'y a pas de pain. — ma kaynch lkhoubz / There is no bread",
          "un kilo de tomates, un litre de lait, une bouteille d'eau — kilo d maticha, litro d lhlib",
          "beaucoup de travail, un peu de sucre, assez de temps — bzaf d lkhedma, chouia d sokkar",
          "trop de bruit, combien de personnes ? — bzaf d sda3, chhal d nnas?",
          "⚠️ Ba3d quantité, dima de (d' qbel voyelle): beaucoup de, machi «beaucoup des»",
        ],
      },
      {
        heading: "Au marché — f souk",
        lines: [
          "Je voudrais un kilo de pommes. — bghit kilo d tffah / I'd like a kilo of apples",
          "Vous avez des oranges ? — wach 3ndkom limoun? / Do you have oranges?",
          "Un peu de fromage, s'il vous plaît. — chouia d fromage, 3afak / A little cheese, please",
          "Je bois du thé le matin. — kanchreb atay f ssbah / I drink tea in the morning",
          "Elle ne boit pas de café. — ma katshrebch l9ahwa / She doesn't drink coffee",
        ],
      },
    ],
    table: {
      caption: "Partitif & quantités",
      rows: [
        ["masculin / féminin", "du pain / de la salade"],
        ["voyelle / pluriel", "de l'eau / des légumes"],
        ["négation", "pas de viande, pas de pain"],
        ["quantité", "un kilo de, beaucoup de, un peu de, combien de"],
      ],
    },
    questions: [
      {
        q: "Je voudrais ___ eau, s'il vous plaît.",
        options: ["du", "de l'", "de la"],
        answer: 1,
        whyDarija: "Eau katbda b voyelle: de l'eau.",
        whyEn: "Eau starts with a vowel: de l'eau.",
      },
      {
        q: "Il mange ___ pain tous les matins.",
        options: ["du", "de la", "des"],
        answer: 0,
        whyDarija: "Pain masculin: du pain.",
        whyEn: "Pain is masculine: du pain.",
      },
      {
        q: "Je ne bois pas ___ café le soir.",
        options: ["du", "de", "des"],
        answer: 1,
        whyDarija: "Ba3d négation, du kaywelli de: pas de café.",
        whyEn: "After a negation, du becomes de: pas de café.",
      },
      {
        q: "Un kilo ___ tomates, s'il vous plaît.",
        options: ["des", "de la", "de"],
        answer: 2,
        whyDarija: "Ba3d quantité (un kilo), dima de: un kilo de tomates.",
        whyEn: "After a quantity (un kilo), always de: un kilo de tomates.",
      },
      {
        q: "Elle a beaucoup ___ travail aujourd'hui.",
        options: ["de", "du", "des"],
        answer: 0,
        whyDarija: "Beaucoup de + nom, bla article: beaucoup de travail.",
        whyEn: "Beaucoup de + noun, no article: beaucoup de travail.",
      },
    ],
  },
  {
    id: "verbes-reflechis",
    titleFr: "Les verbes réfléchis",
    titleDarija: "Verbes réfléchis: se lever, se coucher... ana kandir l rasi",
    titleEn: "Reflexive verbs (se lever, se coucher…)",
    emoji: "🪞",
    introDarija:
      "Se lever, se laver, se coucher: l'action katrja3 3la nafs chakhss. F darija kangolou «kanfi9, kanghsel», walakin f lfrancais khassek tzid me/te/se/nous/vous/se qbel lverbe.",
    introEn:
      "Se lever, se laver, se coucher: the action comes back to the same person. In Darija you just say “kanfi9”, but in French you must add me/te/se/nous/vous/se before the verb.",
    blocks: [
      {
        heading: "Se lever au présent — l'exemple l'asasi",
        lines: [
          "je me lève — kanfi9 / I get up · tu te lèves — katfi9 / you get up",
          "il/elle se lève — kayfi9 / katfi9 · nous nous levons — kanfi9ou",
          "vous vous levez — katfi9ou · ils/elles se lèvent — kayfi9ou",
          "Qbel voyelle: je m'appelle, tu t'appelles, il s'appelle — smiti, smitek, smito",
          "Verbes mohimmin: se réveiller (fa9), se laver (ghsel), s'habiller (lbs), se coucher (n3es), se reposer (rtah)",
        ],
      },
      {
        heading: "La journée — nharek b verbes réfléchis",
        lines: [
          "Je me réveille à six heures. — kanfi9 m3a stta / I wake up at six",
          "Je me lève, je me lave et je m'habille. — kanfi9, kanghsel w kanlbs / I get up, wash and get dressed",
          "Elle se couche tôt. — katn3es bekri / She goes to bed early",
          "Nous nous reposons le dimanche. — kanrtahou nhar lhad / We rest on Sundays",
          "Comment tu t'appelles ? — chnou smitek? / What's your name?",
        ],
      },
      {
        heading: "Passé composé: toujours avec être",
        lines: [
          "Je me suis levé à sept heures. — f9t m3a sb3a / I got up at seven (masculin)",
          "Elle s'est levée à sept heures. — hiya fa9et m3a sb3a / She got up at seven (féminin: + e)",
          "Nous nous sommes couchés tard. — n3sna m3atlin / We went to bed late (pluriel: + s)",
          "⚠️ L'ordre: sujet + me/te/se + être + participe: je me suis levé (machi «je suis me levé»)",
          "Négation: Je ne me suis pas levé tôt. — ma f9tch bekri / I didn't get up early",
        ],
      },
    ],
    table: {
      caption: "Se lever: présent & passé composé",
      rows: [
        ["je / tu / il", "je me lève / tu te lèves / il se lève"],
        ["nous / vous / ils", "nous nous levons / vous vous levez / ils se lèvent"],
        ["passé composé", "je me suis levé(e), elle s'est levée, nous nous sommes levés"],
      ],
    },
    questions: [
      {
        q: "Je ___ lève à six heures tous les jours.",
        options: ["se", "me", "te"],
        answer: 1,
        whyDarija: "M3a je, l'pronom howa me: je me lève.",
        whyEn: "With je, the pronoun is me: je me lève.",
      },
      {
        q: "Comment tu ___ ?",
        options: ["t'appelles", "s'appelle", "m'appelle"],
        answer: 0,
        whyDarija: "Tu + te, w qbel voyelle t': tu t'appelles.",
        whyEn: "Tu + te, and t' before a vowel: tu t'appelles.",
      },
      {
        q: "Elle ___ couchée tôt hier soir.",
        options: ["a", "s'est", "se"],
        answer: 1,
        whyDarija: "Passé composé réfléchi b être: elle s'est couchée, b accord féminin.",
        whyEn: "Reflexive passé composé uses être: elle s'est couchée, with feminine agreement.",
      },
      {
        q: "Nous ___ reposons le week-end.",
        options: ["nous", "vous", "se"],
        answer: 0,
        whyDarija: "Nous + nous: nous nous reposons.",
        whyEn: "Nous + nous: nous nous reposons.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Je suis me levé à sept heures.", "Je me suis levé à sept heures.", "Je me ai levé à sept heures."],
        answer: 1,
        whyDarija: "L'ordre: je + me + suis + levé. W auxiliaire howa être, machi avoir.",
        whyEn: "The order is je + me + suis + levé, and the auxiliary is être, not avoir.",
      },
    ],
  },
  {
    id: "imperatif",
    titleFr: "L'impératif",
    titleDarija: "Impératif: gol l chi wahed chnou ydir — écoute, allons, venez",
    titleEn: "The imperative (giving instructions)",
    emoji: "📣",
    introDarija:
      "Impératif howa bach t3ti awamir, nsaih wla da3wat: «Écoute!», «Viens ici!», «Allons-y!». Ma kaynch pronom sujet, w ghir tlatat achkal: tu, nous, vous.",
    introEn:
      "The imperative gives orders, advice or invitations: “Écoute!”, “Viens ici!”, “Allons-y!”. There is no subject pronoun, and only three forms: tu, nous, vous.",
    blocks: [
      {
        heading: "La formule — présent bla pronom",
        lines: [
          "tu: Écoute ! Regarde ! Viens ! — sma3! chouf! aji! / Listen! Look! Come!",
          "⚠️ Verbes -er m3a tu: 7iyed l s: tu écoutes → Écoute ! (machi «écoutes»)",
          "nous: Allons-y ! Mangeons ! — yallah nmchiw! naklou! / Let's go! Let's eat!",
          "vous: Venez ici ! Écoutez-moi ! — ajiw hna! sm3ouni! / Come here! Listen to me!",
          "Qbel y/en, l s katrja3: Vas-y ! Manges-en ! — sir! koul mno! / Go on! Eat some!",
        ],
      },
      {
        heading: "Exceptions w négatif",
        lines: [
          "être → Sois prudent ! Soyons calmes ! Soyez à l'heure ! — koun hadi! / Be careful!",
          "avoir → Aie patience ! Ayons confiance ! Ayez confiance ! — sber! / Be patient!",
          "savoir → Sache que je suis là. — 3ref bli ana hna / Know that I am here",
          "Négatif: Ne parle pas ! Ne partez pas ! — ma tehderch! ma tmchiwch! / Don't speak! Don't leave!",
          "⚠️ Négatif kay7awet lverbe: ne + verbe + pas, bhal présent walakin bla sujet",
        ],
      },
      {
        heading: "Exemples dyal kol nhar",
        lines: [
          "Attends-moi ici, s'il te plaît. — tsennani hna, 3afak / Wait for me here, please",
          "Tournez à gauche, puis continuez tout droit. — dour 3la lissr, w kemmel nichan / Turn left, then go straight",
          "Prends ton temps. — khod wa9tek / Take your time",
          "Ne t'inquiète pas ! — ma tkhaffch! / Don't worry!",
          "💡 Bach tkoun poli, zid s'il te plaît / s'il vous plaît, wla sta3mel vous",
        ],
      },
    ],
    table: {
      caption: "Impératif: tu / nous / vous",
      rows: [
        ["parler", "Parle ! / Parlons ! / Parlez !"],
        ["venir", "Viens ! / Venons ! / Venez !"],
        ["être / avoir", "Sois ! Soyons ! Soyez ! · Aie ! Ayons ! Ayez !"],
        ["négatif", "Ne parle pas ! Ne partez pas !"],
      ],
    },
    questions: [
      {
        q: "___ ton livre, s'il te plaît ! (ouvrir, tu)",
        options: ["Ouvres", "Ouvre", "Ouvrez"],
        answer: 1,
        whyDarija: "Ouvrir kaytsarref bhal -er, w tu bla s: Ouvre !",
        whyEn: "Ouvrir conjugates like an -er verb, and tu drops the s: Ouvre !",
      },
      {
        q: "___-y, on est en retard ! (aller, nous)",
        options: ["Allez", "Va", "Allons"],
        answer: 2,
        whyDarija: "Nous: Allons-y! = yallah nmchiw. Va dyal tu, allez dyal vous.",
        whyEn: "Nous: Allons-y! = let's go. Va is tu, allez is vous.",
      },
      {
        q: "___ à l'heure demain ! (être, vous)",
        options: ["Êtes", "Soyez", "Sois"],
        answer: 1,
        whyDarija: "Être f impératif exception: soyez m3a vous, sois m3a tu.",
        whyEn: "Être is irregular in the imperative: soyez with vous, sois with tu.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Ne pas parle !", "Parle ne pas !", "Ne parle pas !"],
        answer: 2,
        whyDarija: "Négatif: ne + verbe + pas: Ne parle pas !",
        whyEn: "Negative: ne + verb + pas: Ne parle pas !",
      },
      {
        q: "___ ici, s'il vous plaît ! (venir, vous)",
        options: ["Venez", "Viens", "Venons"],
        answer: 0,
        whyDarija: "Vous + venez: Venez ici! Viens dyal tu.",
        whyEn: "Vous + venez: Venez ici! Viens is for tu.",
      },
    ],
  },
  {
    id: "comparatif",
    titleFr: "Le comparatif",
    titleDarija: "Comparatif: kter mn, 9el mn, bhal... plus, moins, aussi",
    titleEn: "Comparatives (more / less / as … as)",
    emoji: "⚖️",
    introDarija:
      "Bach t9aren joj hwayej: plus…que (kter mn), moins…que (9el mn), aussi…que (bhal). W 3ndek joj kelmat khassin: meilleur (ahsan) w mieux (b tari9a ahsan).",
    introEn:
      "To compare two things: plus…que (more than), moins…que (less than), aussi…que (as…as). Plus two special words: meilleur (better, adjective) and mieux (better, adverb).",
    blocks: [
      {
        heading: "Plus, moins, aussi… que",
        lines: [
          "Paris est plus grande que Rabat. — Paris kber mn Rabat / Paris is bigger than Rabat",
          "Ce train est moins rapide que l'autre. — had train abtae mn lakhor / This train is slower than the other",
          "Elle est aussi fatiguée que moi. — hiya 3yana bhal ana / She is as tired as me",
          "Je travaille plus que lui. — kankhdem kter mno / I work more than him",
          "⚠️ Ba3d que: moi, toi, lui, elle, nous, vous, eux — machi je/tu: plus grand que moi",
        ],
      },
      {
        heading: "Meilleur vs mieux — ma tkhaltch binathom",
        lines: [
          "meilleur = ahsan (adjectif, m3a nom): C'est le meilleur restaurant. — hada ahsan restaurant",
          "bon → meilleur (machi «plus bon» ❌): Ce café est meilleur que l'autre.",
          "mieux = b tari9a ahsan (adverbe, m3a verbe): Tu parles mieux que moi. — katheder ahsan mnni",
          "bien → mieux (machi «plus bien» ❌): Je vais mieux aujourd'hui. — ana ahsan lyoum",
          "💡 Nom ba3d? meilleur. Verbe qbel? mieux.",
        ],
      },
      {
        heading: "Quantités: plus de, moins de, autant de",
        lines: [
          "J'ai plus de travail que toi. — 3ndi khedma kter mnek / I have more work than you",
          "Il a moins d'argent que nous. — 3ndo flouss 9el mnna / He has less money than us",
          "Elle a autant d'amis que moi. — 3ndha shab bhal ana b dabt / She has as many friends as me",
          "Le plus / la plus = lakbar: C'est la plus grande ville. — hiya akbar mdina / It's the biggest city",
        ],
      },
    ],
    table: {
      caption: "Comparatif",
      rows: [
        ["plus… que / moins… que", "plus grand que moi / moins rapide que l'autre"],
        ["aussi… que", "aussi fatiguée que moi"],
        ["bon → meilleur", "le meilleur restaurant (adjectif)"],
        ["bien → mieux", "tu parles mieux que moi (adverbe)"],
      ],
    },
    questions: [
      {
        q: "Casablanca est ___ grande que Agadir.",
        options: ["plus", "aussi de", "meilleur"],
        answer: 0,
        whyDarija: "Plus + adjectif + que: plus grande que.",
        whyEn: "Plus + adjective + que: plus grande que.",
      },
      {
        q: "Ce restaurant est ___ que l'autre. (bon)",
        options: ["plus bon", "meilleur", "mieux"],
        answer: 1,
        whyDarija: "Bon kaywelli meilleur, machi «plus bon». Mieux l adverbe.",
        whyEn: "Bon becomes meilleur, never “plus bon”. Mieux is the adverb.",
      },
      {
        q: "Tu chantes ___ que moi. (bien)",
        options: ["meilleur", "plus bien", "mieux"],
        answer: 2,
        whyDarija: "M3a verbe (chanter), sta3mel mieux: tu chantes mieux.",
        whyEn: "With a verb (chanter), use mieux: tu chantes mieux.",
      },
      {
        q: "Il est aussi grand ___ son frère.",
        options: ["de", "que", "comme"],
        answer: 1,
        whyDarija: "Aussi…que: aussi grand que son frère.",
        whyEn: "Aussi…que: aussi grand que son frère.",
      },
      {
        q: "J'ai moins ___ temps que toi cette semaine.",
        options: ["de", "que", "des"],
        answer: 0,
        whyDarija: "Quantité: moins de + nom: moins de temps que toi.",
        whyEn: "Quantity: moins de + noun: moins de temps que toi.",
      },
    ],
  },
  {
    id: "superlatif",
    titleFr: "Le superlatif",
    titleDarija: "Superlatif: lakbar, ahsan, l'asghar... le plus, le meilleur",
    titleEn: "Superlatives (the biggest, the best…)",
    emoji: "🏆",
    introDarija:
      "Comparatif kay9aren joj, superlatif kaygol chkoun numero wahed f l groupe kamel: le plus grand (lakbar), la plus belle (ajmal wa7da), le meilleur (ahsan wahed).",
    introEn:
      "The comparative compares two, the superlative says who is number one in the whole group: le plus grand (the biggest), la plus belle (the prettiest), le meilleur (the best).",
    blocks: [
      {
        heading: "Le / la / les plus + adjectif",
        lines: [
          "C'est le plus grand appartement de l'immeuble. — hada akbar appartement f l'immeuble / It's the biggest flat in the building",
          "Elle est la plus rapide de l'équipe. — hiya asra3 wa7da f l'équipe / She is the fastest in the team",
          "Ce sont les plus beaux jours de l'année. — hado ajmal ayam f l3am / These are the most beautiful days of the year",
          "Le moins cher = larkhas: C'est le train le moins cher. — hada arkhas train / It's the cheapest train",
          "⚠️ L'article kaytbeddel m3a l genre: le plus grand, la plus grande, les plus grands.",
        ],
      },
      {
        heading: "Meilleur, pire, moindre — formes spéciales",
        lines: [
          "bon → le meilleur (ahsan): C'est le meilleur café de Paris. — hada ahsan 9ahwa f Paris",
          "mauvais → le pire (akhayb): C'est le pire jour de la semaine. — hada akhayb nhar f simana",
          "bien → le mieux: C'est lui qui parle le mieux. — huwa li kayheder ahsan wahed",
          "💡 Ma tgolch «le plus bon» ❌, gol «le meilleur».",
        ],
      },
      {
        heading: "De + groupe, w position",
        lines: [
          "Ba3d superlatif, «de» + l groupe: le plus grand de la classe / de Paris / du Maroc.",
          "Adjectif 9bel nom: le plus beau jour. Adjectif ba3d nom: le jour le plus beau — joj s7a7.",
          "C'est le restaurant le plus proche d'ici. — hada a9rab restaurant mn hna / It's the nearest restaurant from here",
        ],
      },
    ],
    table: {
      caption: "Superlatif",
      rows: [
        ["le / la / les plus + adjectif", "le plus grand, la plus grande, les plus grands"],
        ["le / la / les moins + adjectif", "le moins cher = larkhas"],
        ["bon → le meilleur", "le meilleur café (machi «le plus bon»)"],
        ["mauvais → le pire", "le pire jour"],
        ["+ de + groupe", "le plus rapide de l'équipe"],
      ],
    },
    questions: [
      {
        q: "C'est ___ grand immeuble de la ville.",
        options: ["le plus", "plus que", "aussi"],
        answer: 0,
        whyDarija: "Superlatif: le plus + adjectif + de: le plus grand immeuble de la ville.",
        whyEn: "Superlative: le plus + adjective + de: le plus grand immeuble de la ville.",
      },
      {
        q: "Elle est ___ belle fille de la classe.",
        options: ["le plus", "la plus", "les plus"],
        answer: 1,
        whyDarija: "Fille féminin, donc la plus belle.",
        whyEn: "Fille is feminine, so la plus belle.",
      },
      {
        q: "C'est le ___ restaurant du quartier. (bon)",
        options: ["plus bon", "meilleur", "mieux"],
        answer: 1,
        whyDarija: "Bon kaywelli meilleur: le meilleur restaurant, machi «le plus bon».",
        whyEn: "Bon becomes meilleur: le meilleur restaurant, never “le plus bon”.",
      },
      {
        q: "C'est le train ___ cher, je le prends !",
        options: ["le moins", "moins que", "aussi"],
        answer: 0,
        whyDarija: "Larkhas = le moins cher.",
        whyEn: "The cheapest = le moins cher.",
      },
      {
        q: "Il est le plus rapide ___ l'équipe.",
        options: ["que", "de", "à"],
        answer: 1,
        whyDarija: "Ba3d superlatif kangoulo de + l groupe: de l'équipe. Que hiya dyal comparatif.",
        whyEn: "After a superlative we say de + the group: de l'équipe. Que belongs to comparatives.",
      },
      {
        q: "C'est ___ jour de ma vie ! (mauvais)",
        options: ["le plus mauvais que", "le pire", "le mieux"],
        answer: 1,
        whyDarija: "Mauvais kaywelli le pire f superlatif.",
        whyEn: "Mauvais becomes le pire in the superlative.",
      },
    ],
  },
  {
    id: "pronoms-cod-coi",
    titleFr: "Les pronoms le, la, les, lui, leur",
    titleDarija: "Pronoms COD/COI: le, la, les, lui, leur — bach ma t3awedch lkelma",
    titleEn: "Object pronouns le, la, les, lui, leur",
    emoji: "🎯",
    introDarija:
      "«Tu connais Sara ? — Oui, je la connais.» Pronom kay3awwed l nom w kayji 9bel l verbe. Le/la/les l chi haja wla bnadem mubachir (COD), lui/leur l «à + bnadem» (COI).",
    introEn:
      "“Tu connais Sara ? — Oui, je la connais.” A pronoun replaces the noun and goes before the verb. Le/la/les for a direct thing or person (COD), lui/leur for “à + person” (COI).",
    blocks: [
      {
        heading: "COD: le, la, les, l'",
        lines: [
          "Tu connais le directeur ? — Oui, je le connais. — wach kat3ref lmodir? Ah, kan3rfo",
          "Tu aimes la musique ? — Oui, je l'aime beaucoup. — la + voyelle → l'",
          "Où sont les clés ? — Je les ai dans ma poche. — fin sswart? 3ndi f jibi",
          "⚠️ Pronom 9bel l verbe: je le vois (machi «je vois le» ❌).",
        ],
      },
      {
        heading: "COI: lui, leur (= à + personne)",
        lines: [
          "Je téléphone à Sara. → Je lui téléphone. — kan3ayet liha",
          "Je parle à mes parents. → Je leur parle. — kanheder m3ahom (à + pluriel = leur)",
          "Tu écris à ton frère ? — Oui, je lui écris souvent.",
          "💡 Lui l masculin w féminin b joj: je lui parle = kanheder m3ah wla m3aha.",
        ],
      },
      {
        heading: "Au passé composé w m3a infinitif",
        lines: [
          "Tu as vu le film ? — Oui, je l'ai vu hier. — pronom 9bel l'auxiliaire avoir",
          "Je vais lui téléphoner demain. — m3a infinitif, pronom 9bel l'infinitif",
          "Elle veut les acheter. — bghat tchrihom",
          "⚠️ Ma tkhaltch: je le connais (huwa) vs je lui parle (m3ah / à lui).",
        ],
      },
    ],
    table: {
      caption: "Pronoms COD / COI",
      rows: [
        ["le (masc.) / la (fém.) / l' / les", "je le connais, je la connais, je les connais"],
        ["lui (= à lui / à elle)", "je lui téléphone"],
        ["leur (= à eux / à elles)", "je leur parle"],
        ["position", "9bel l verbe: je le vois · je vais le voir · je l'ai vu"],
      ],
    },
    questions: [
      {
        q: "Tu connais Sara ? — Oui, je ___ connais.",
        options: ["le", "la", "lui"],
        answer: 1,
        whyDarija: "Sara féminin w COD (connaître quelqu'un), donc la: je la connais.",
        whyEn: "Sara is feminine and a direct object (connaître quelqu'un), so la: je la connais.",
      },
      {
        q: "Je téléphone à mon frère. → Je ___ téléphone.",
        options: ["le", "lui", "les"],
        answer: 1,
        whyDarija: "Téléphoner à + personne = COI, donc lui: je lui téléphone.",
        whyEn: "Téléphoner à + person = indirect object, so lui: je lui téléphone.",
      },
      {
        q: "Où sont mes clés ? — Je ___ ai perdues !",
        options: ["lui", "les", "leur"],
        answer: 1,
        whyDarija: "Les clés pluriel COD, donc les: je les ai perdues.",
        whyEn: "Les clés is plural direct object, so les: je les ai perdues.",
      },
      {
        q: "Je parle à mes parents tous les soirs. → Je ___ parle.",
        options: ["les", "leur", "lui"],
        answer: 1,
        whyDarija: "À + pluriel (mes parents) = leur: je leur parle.",
        whyEn: "À + plural (mes parents) = leur: je leur parle.",
      },
      {
        q: "Tu as vu le film ? — Oui, je ___ ai vu hier.",
        options: ["l'", "lui", "le vu"],
        answer: 0,
        whyDarija: "Le film COD, w 9bel voyelle (ai) le kaywelli l': je l'ai vu.",
        whyEn: "Le film is a direct object, and before a vowel (ai) le becomes l': je l'ai vu.",
      },
      {
        q: "Elle va acheter les pommes. → Elle va ___ acheter.",
        options: ["leur", "les", "lui"],
        answer: 1,
        whyDarija: "Les pommes COD pluriel = les, w pronom 9bel l'infinitif acheter.",
        whyEn: "Les pommes is a plural direct object = les, and the pronoun goes before the infinitive acheter.",
      },
    ],
  },
  {
    id: "y-en",
    titleFr: "Les pronoms y et en",
    titleDarija: "Y w en: j'y vais, j'en veux — joj pronoms sghar w mohimmin",
    titleEn: "The pronouns y and en",
    emoji: "🧲",
    introDarija:
      "Y kay3awwed blasa wla «à + haja»: Tu vas à Paris ? — Oui, j'y vais. En kay3awwed «de + haja» wla quantité: Tu veux du café ? — Oui, j'en veux.",
    introEn:
      "Y replaces a place or “à + thing”: Tu vas à Paris ? — Oui, j'y vais. En replaces “de + thing” or a quantity: Tu veux du café ? — Oui, j'en veux.",
    blocks: [
      {
        heading: "Y = à / dans / chez + lieu ou chose",
        lines: [
          "Tu vas à la gare ? — Oui, j'y vais maintenant. — ghadi l la gare? Ah, ghadi liha daba",
          "Elle habite à Lyon. → Elle y habite depuis deux ans.",
          "Tu penses à ton examen ? — Oui, j'y pense souvent. — y = à + chose tani",
          "⚠️ Ma kangoulouch y l bnadem: je pense à Sara → je pense à elle (machi «j'y pense» l Sara).",
        ],
      },
      {
        heading: "En = de + chose / quantité",
        lines: [
          "Tu veux du pain ? — Oui, j'en veux, merci. — bghiti lkhoubz? Ah, bghito",
          "Combien de frères as-tu ? — J'en ai deux. — chhal 3ndek d lkhot? 3ndi joj (en + nombre)",
          "Elle revient de Paris. → Elle en revient demain. — en = de + lieu tani",
          "Il y a des places ? — Oui, il y en a. — wach kayn blays? Ah, kayn",
        ],
      },
      {
        heading: "Position w phrases dyal kol nhar",
        lines: [
          "Pronom 9bel l verbe: j'y vais, j'en veux, je vais y aller, j'en ai acheté.",
          "Allons-y ! — yallah nmchiw! / Let's go!",
          "Je n'en peux plus. — ma b9itch 9ader / I can't take it anymore",
          "💡 Soual b à → jawab b y. Soual b de / du / des / quantité → jawab b en.",
        ],
      },
    ],
    table: {
      caption: "Y ou en ?",
      rows: [
        ["y = à / dans / chez + lieu, à + chose", "Tu vas à Paris ? — J'y vais."],
        ["en = de + chose, du/de la/des, quantité", "Tu veux du café ? — J'en veux."],
        ["en + nombre", "Combien ? — J'en ai deux."],
        ["position", "9bel l verbe: j'y vais · j'en ai acheté"],
      ],
    },
    questions: [
      {
        q: "Tu vas à la pharmacie ? — Oui, j'___ vais.",
        options: ["en", "y", "le"],
        answer: 1,
        whyDarija: "À + lieu (la pharmacie) = y: j'y vais.",
        whyEn: "À + place (la pharmacie) = y: j'y vais.",
      },
      {
        q: "Tu veux du thé ? — Oui, j'___ veux bien.",
        options: ["y", "en", "la"],
        answer: 1,
        whyDarija: "Du thé quantité = en: j'en veux bien.",
        whyEn: "Du thé is a quantity = en: j'en veux bien.",
      },
      {
        q: "Combien de sœurs as-tu ? — J'___ ai une.",
        options: ["y", "en", "les"],
        answer: 1,
        whyDarija: "M3a nombre kangoulo en + nombre: j'en ai une.",
        whyEn: "With a number we say en + number: j'en ai une.",
      },
      {
        q: "Elle habite à Marseille. → Elle ___ habite.",
        options: ["en", "y", "lui"],
        answer: 1,
        whyDarija: "À + ville = y: elle y habite.",
        whyEn: "À + city = y: elle y habite.",
      },
      {
        q: "Il revient du marché. → Il ___ revient.",
        options: ["y", "en", "le"],
        answer: 1,
        whyDarija: "De + lieu (du marché) = en: il en revient.",
        whyEn: "De + place (du marché) = en: il en revient.",
      },
      {
        q: "Tu penses à ton travail ? — Oui, j'___ pense.",
        options: ["en", "y", "lui"],
        answer: 1,
        whyDarija: "Penser à + chose = y: j'y pense.",
        whyEn: "Penser à + thing = y: j'y pense.",
      },
    ],
  },
  {
    id: "relatif",
    titleFr: "Qui, que, où : les relatifs",
    titleDarija: "Relatifs qui, que, où: l'homme qui parle, le livre que je lis",
    titleEn: "Relative pronouns qui, que, où",
    emoji: "🔗",
    introDarija:
      "Bach trabet joj phrases w twassaf bnadem wla haja: qui ba3d sujet (l'homme qui parle), que ba3d objet (le livre que je lis), où l blasa wla wa9t (la ville où j'habite).",
    introEn:
      "To link two sentences and describe a person or thing: qui after the subject (l'homme qui parle), que after the object (le livre que je lis), où for place or time (la ville où j'habite).",
    blocks: [
      {
        heading: "Qui = sujet (huwa li kaydir l'action)",
        lines: [
          "L'homme qui parle est mon professeur. — rrajel li kayheder howa lostad dyali",
          "La femme qui travaille ici est gentille. — lmra li katkhadem hna latifa",
          "C'est un ami qui habite à Paris. — sahbi li saken f Paris",
          "💡 Ba3d qui kayji verbe direct: qui parle, qui est, qui habite.",
        ],
      },
      {
        heading: "Que = objet (l haja li katw9e3 3liha l'action)",
        lines: [
          "Le livre que je lis est intéressant. — lktab li kan9ra mohim",
          "La maison que tu vois est la mienne. — ddar li katchef hiya dyali",
          "Les pommes que j'ai achetées sont bonnes. — tffah li chrit zwin",
          "⚠️ Que + voyelle → qu': le film qu'elle regarde.",
        ],
      },
      {
        heading: "Où = lieu ou moment",
        lines: [
          "La ville où j'habite est petite. — lmdina fin saken sghira",
          "Le café où on se rencontre est fermé. — l9ahwa fin kantla9aw msdoda",
          "Le jour où je suis arrivé, il pleuvait. — nhar li wselt, kant chta",
          "💡 Test: verbe ba3d? qui. Sujet + verbe ba3d? que. Blasa/wa9t? où.",
        ],
      },
    ],
    table: {
      caption: "Qui, que, où",
      rows: [
        ["qui + verbe (sujet)", "l'homme qui parle"],
        ["que + sujet + verbe (objet)", "le livre que je lis"],
        ["où + sujet + verbe (lieu/temps)", "la ville où j'habite"],
      ],
    },
    questions: [
      {
        q: "La femme ___ travaille ici est ma sœur.",
        options: ["que", "qui", "où"],
        answer: 1,
        whyDarija: "La femme hiya sujet dyal travaille, donc qui + verbe.",
        whyEn: "La femme is the subject of travaille, so qui + verb.",
      },
      {
        q: "Le film ___ je regarde est français.",
        options: ["qui", "que", "où"],
        answer: 1,
        whyDarija: "Le film objet (je regarde le film), donc que + je + verbe.",
        whyEn: "Le film is the object (je regarde le film), so que + je + verb.",
      },
      {
        q: "La ville ___ j'habite est près de la mer.",
        options: ["qui", "que", "où"],
        answer: 2,
        whyDarija: "La ville blasa, donc où.",
        whyEn: "La ville is a place, so où.",
      },
      {
        q: "C'est l'ami ___ m'a aidé hier.",
        options: ["que", "qui", "où"],
        answer: 1,
        whyDarija: "L'ami howa li 3awenni (sujet), donc qui.",
        whyEn: "The friend is the one who helped me (subject), so qui.",
      },
      {
        q: "Les clés ___ tu cherches sont sur la table.",
        options: ["qui", "que", "où"],
        answer: 1,
        whyDarija: "Tu cherches les clés: les clés objet, donc que.",
        whyEn: "Tu cherches les clés: les clés is the object, so que.",
      },
      {
        q: "Le jour ___ je suis arrivé, il faisait beau.",
        options: ["que", "qui", "où"],
        answer: 2,
        whyDarija: "Le jour wa9t, donc où tani kaykhdem l lwa9t.",
        whyEn: "Le jour is a moment in time, so où works for time too.",
      },
    ],
  },
  {
    id: "conditionnel-politesse",
    titleFr: "Le conditionnel de politesse",
    titleDarija: "Conditionnel dyal l'adab: je voudrais, j'aimerais, pourriez-vous",
    titleEn: "The polite conditional (je voudrais…)",
    emoji: "🎩",
    introDarija:
      "«Je veux» 9wiya chwiya. B conditionnel, demande dyalek katwelli b adab: je voudrais (bghit b adab), j'aimerais (nbghi), pourriez-vous…? (wach ymken lik...?). Hada howa sirr l français poli!",
    introEn:
      "“Je veux” is a bit strong. With the conditional your request becomes polite: je voudrais (I would like), j'aimerais (I'd love to), pourriez-vous…? (could you…?). This is the secret of polite French!",
    blocks: [
      {
        heading: "Je voudrais / j'aimerais + nom ou infinitif",
        lines: [
          "Je voudrais un café, s'il vous plaît. — bghit 9ahwa, 3afak (b adab)",
          "Je voudrais réserver une table pour deux. — bghit n7jez table l joj",
          "J'aimerais visiter Paris un jour. — nbghi nzour Paris chi nhar",
          "Nous voudrions l'addition, s'il vous plaît. — bghina l'addition, 3afak",
        ],
      },
      {
        heading: "Formation: futur + terminaisons de l'imparfait",
        lines: [
          "Radical dyal futur + -ais, -ais, -ait, -ions, -iez, -aient: je parlerais, tu parlerais, nous parlerions.",
          "Vouloir → je voudrais · pouvoir → je pourrais · aimer → j'aimerais · être → je serais · avoir → j'aurais.",
          "Pourriez-vous répéter, s'il vous plaît ? — wach ymken lik t3awed, 3afak?",
          "Ce serait possible demain ? — wach ymken ghdda? (b adab kter mn «c'est possible ?»)",
        ],
      },
      {
        heading: "Si + imparfait, conditionnel (rêve / hypothèse)",
        lines: [
          "Si j'avais de l'argent, je voyagerais. — ila kan 3ndi lflouss, ghadi nsafar",
          "Si tu venais, je serais content. — ila jiti, ghadi nkoun ferhan",
          "⚠️ Ba3d si, ma kangoulouch conditionnel: si j'aurais ❌ → si j'avais ✔.",
          "💡 L l'adab ghir hfed: je voudrais, j'aimerais, pourriez-vous, ce serait possible.",
        ],
      },
    ],
    table: {
      caption: "Conditionnel de politesse",
      rows: [
        ["je voudrais / nous voudrions", "je voudrais un café"],
        ["j'aimerais", "j'aimerais visiter Paris"],
        ["pourriez-vous… ?", "pourriez-vous répéter ?"],
        ["ce serait possible ?", "ce serait possible demain ?"],
        ["si + imparfait → conditionnel", "si j'avais de l'argent, je voyagerais"],
      ],
    },
    questions: [
      {
        q: "Au café, b adab: «___ un thé, s'il vous plaît.»",
        options: ["Je veux", "Je voudrais", "Donne-moi"],
        answer: 1,
        whyDarija: "Je voudrais hiya l tari9a l polite. Je veux 9wiya, donne-moi impératif machi b adab.",
        whyEn: "Je voudrais is the polite way. Je veux is strong, donne-moi is an impolite command.",
      },
      {
        q: "___-vous m'aider, s'il vous plaît ?",
        options: ["Pourriez", "Pouvoir", "Peux"],
        answer: 0,
        whyDarija: "Pourriez-vous hiya soual b adab b conditionnel dyal pouvoir.",
        whyEn: "Pourriez-vous is the polite question with the conditional of pouvoir.",
      },
      {
        q: "J'___ visiter le Maroc avec toi un jour.",
        options: ["aimerais", "aime hier", "aimer"],
        answer: 0,
        whyDarija: "J'aimerais + infinitif: j'aimerais visiter.",
        whyEn: "J'aimerais + infinitive: j'aimerais visiter.",
      },
      {
        q: "Si j'avais le temps, je ___ avec toi.",
        options: ["viendrais", "viendrai hier", "venir"],
        answer: 0,
        whyDarija: "Si + imparfait (j'avais) → conditionnel: je viendrais.",
        whyEn: "Si + imparfait (j'avais) → conditional: je viendrais.",
      },
      {
        q: "Choisis la phrase correcte :",
        options: ["Si j'aurais de l'argent, je voyagerais.", "Si j'avais de l'argent, je voyagerais.", "Si j'ai de l'argent hier, je voyagerais."],
        answer: 1,
        whyDarija: "Ba3d si kangoulo imparfait (j'avais), machi conditionnel (j'aurais).",
        whyEn: "After si we use the imparfait (j'avais), not the conditional (j'aurais).",
      },
      {
        q: "Nous ___ l'addition, s'il vous plaît.",
        options: ["voudrions", "vouloir", "veulent"],
        answer: 0,
        whyDarija: "Nous + voudrions: nous voudrions l'addition.",
        whyEn: "Nous + voudrions: nous voudrions l'addition.",
      },
    ],
  },
  {
    id: "passe-recent-progressif",
    titleFr: "Venir de & être en train de",
    titleDarija: "Passé récent w progressif: je viens de manger, je suis en train de travailler",
    titleEn: "Just done & in the middle of (venir de / être en train de)",
    emoji: "⏳",
    introDarija:
      "Joj structures sahlin w kaysta3mlou bzaf: venir de + infinitif = yallah salit daba (je viens de manger), être en train de + infinitif = ana f wast l'action daba (je suis en train de travailler).",
    introEn:
      "Two easy, very common structures: venir de + infinitive = I just finished (je viens de manger), être en train de + infinitive = I am in the middle of it right now (je suis en train de travailler).",
    blocks: [
      {
        heading: "Venir de + infinitif = passé récent (yallah daba)",
        lines: [
          "Je viens de manger. — yallah klit daba / I have just eaten",
          "Elle vient d'arriver. — yallah wslat daba / She has just arrived",
          "Nous venons de finir le travail. — yallah salina lkhedma / We have just finished work",
          "⚠️ Venir conjugé au présent + de + infinitif: je viens de, tu viens de, il vient de, nous venons de, vous venez de, ils viennent de.",
        ],
      },
      {
        heading: "Être en train de + infinitif = action en cours",
        lines: [
          "Je suis en train de travailler. — ana khddam daba, f wast lkhedma / I'm working right now",
          "Tu es en train de manger ? — wach katakol daba? / Are you eating right now?",
          "Ils sont en train de regarder un film. — huma kaytferjo f film daba",
          "💡 Présent wa7do kaykfi souvent (je travaille), walakin en train de kay2akked «daba, f had lwa9t».",
        ],
      },
      {
        heading: "Au passé tani",
        lines: [
          "Je venais de partir quand tu as appelé. — yallah mchit melli 3ayetti liya",
          "J'étais en train de dormir quand le téléphone a sonné. — kent na3s melli sonna téléphone",
          "⚠️ Ma tkhallatch m3a futur proche: je vais manger = ghadi nakol (futur), je viens de manger = yallah klit (passé).",
        ],
      },
    ],
    table: {
      caption: "Venir de / être en train de",
      rows: [
        ["venir de + infinitif", "je viens de manger = yallah klit"],
        ["être en train de + infinitif", "je suis en train de manger = kanakol daba"],
        ["aller + infinitif (futur proche)", "je vais manger = ghadi nakol"],
      ],
    },
    questions: [
      {
        q: "Je ___ de finir mon travail, je suis libre maintenant.",
        options: ["viens", "vais", "suis en train"],
        answer: 0,
        whyDarija: "Yallah salit = je viens de finir (passé récent).",
        whyEn: "I just finished = je viens de finir (recent past).",
      },
      {
        q: "Ne me dérange pas, je ___ de travailler.",
        options: ["viens", "suis en train", "vais"],
        answer: 1,
        whyDarija: "Ana f wast lkhedma daba = je suis en train de travailler.",
        whyEn: "I'm in the middle of working = je suis en train de travailler.",
      },
      {
        q: "Elle vient d'arriver. Ça veut dire :",
        options: ["Elle va arriver demain.", "Elle est arrivée il y a deux minutes.", "Elle arrive tous les jours."],
        answer: 1,
        whyDarija: "Venir de + infinitif = yallah w9e3 daba: wslat ghir daba.",
        whyEn: "Venir de + infinitive = it just happened: she arrived a moment ago.",
      },
      {
        q: "Nous ___ de manger, on n'a plus faim.",
        options: ["venons", "sommes en train hier", "allons hier"],
        answer: 0,
        whyDarija: "Nous venons de manger: venir m3a nous = venons.",
        whyEn: "Nous venons de manger: venir with nous = venons.",
      },
      {
        q: "Ils sont en train de regarder la télé. =",
        options: ["Ils ont regardé la télé hier.", "Ils regardent la télé maintenant.", "Ils vont regarder la télé demain."],
        answer: 1,
        whyDarija: "En train de = l'action w9a daba: kaytferjo daba.",
        whyEn: "En train de = the action is happening now: they are watching now.",
      },
      {
        q: "J'étais en train de dormir quand tu ___ .",
        options: ["as appelé", "appeler demain", "appelles hier"],
        answer: 0,
        whyDarija: "Action twila f passé (j'étais en train de dormir) w action 9sira 9at3atha (tu as appelé).",
        whyEn: "A long past action (j'étais en train de dormir) interrupted by a short one (tu as appelé).",
      },
    ],
  },
  {
    id: "modaux-infinitif",
    titleFr: "Devoir, pouvoir, vouloir + infinitif",
    titleDarija: "Modaux + infinitif: je dois, je peux, je veux, il faut",
    titleEn: "Modal verbs + infinitive (must, can, want, il faut)",
    emoji: "🔑",
    introDarija:
      "Devoir (khasni), pouvoir (n9der), vouloir (bghit) + verbe akher bla conjugaison (infinitif): je dois partir, je peux aider, je veux apprendre. W «il faut» = khass / darouri.",
    introEn:
      "Devoir (must), pouvoir (can), vouloir (want) + another verb unchanged (infinitive): je dois partir, je peux aider, je veux apprendre. And “il faut” = it is necessary.",
    blocks: [
      {
        heading: "Devoir, pouvoir, vouloir au présent",
        lines: [
          "devoir: je dois, tu dois, il doit, nous devons, vous devez, ils doivent — khassni / I must",
          "pouvoir: je peux, tu peux, il peut, nous pouvons, vous pouvez, ils peuvent — n9der / I can",
          "vouloir: je veux, tu veux, il veut, nous voulons, vous voulez, ils veulent — bghit / I want",
          "Je dois travailler demain. — khassni nkhdem ghdda / I must work tomorrow",
        ],
      },
      {
        heading: "Modal + infinitif (verbe tani ma kaytbeddelch)",
        lines: [
          "Je peux t'aider ? — wach n9der n3awnek? / Can I help you?",
          "Elle veut apprendre le français. — bghat tt3allem lfrancais / She wants to learn French",
          "Nous devons partir à huit heures. — khassna nmchiw m3a tmanya",
          "⚠️ Ma kangoulouch «je dois je pars» ❌: verbe tani dima infinitif: je dois partir.",
        ],
      },
      {
        heading: "Il faut = darouri (impersonnel)",
        lines: [
          "Il faut travailler pour réussir. — khass lkhedma bach tnja7 / You must work to succeed",
          "Il faut un passeport pour voyager. — khass passeport bach tsafar",
          "Il ne faut pas arriver en retard. — ma khassch twsal retard",
          "💡 Il faut + infinitif (l kolchi) wla il faut + nom. L bnadem b dabt: je dois, tu dois...",
        ],
      },
    ],
    table: {
      caption: "Modaux + infinitif",
      rows: [
        ["je dois / nous devons + infinitif", "je dois partir"],
        ["je peux / nous pouvons + infinitif", "je peux aider"],
        ["je veux / nous voulons + infinitif", "je veux apprendre"],
        ["il faut + infinitif / nom", "il faut travailler · il faut un passeport"],
      ],
    },
    questions: [
      {
        q: "Je ___ partir maintenant, il est tard.",
        options: ["dois", "devoir", "doivent"],
        answer: 0,
        whyDarija: "Je + dois + infinitif partir: je dois partir.",
        whyEn: "Je + dois + infinitive partir: je dois partir.",
      },
      {
        q: "Tu ___ m'aider, s'il te plaît ?",
        options: ["peux", "pouvoir", "peut"],
        answer: 0,
        whyDarija: "Tu + peux: tu peux m'aider ?",
        whyEn: "Tu + peux: tu peux m'aider ?",
      },
      {
        q: "Elle veut ___ le français.",
        options: ["apprend", "apprendre", "apprenons"],
        answer: 1,
        whyDarija: "Ba3d vouloir, verbe tani infinitif: elle veut apprendre.",
        whyEn: "After vouloir, the second verb is infinitive: elle veut apprendre.",
      },
      {
        q: "___ un billet pour prendre le train.",
        options: ["Il faut", "Je faut", "Nous faut"],
        answer: 0,
        whyDarija: "Il faut + nom: il faut un billet. Il faut ma kaytbeddelch.",
        whyEn: "Il faut + noun: il faut un billet. Il faut never changes.",
      },
      {
        q: "Nous ___ travailler demain matin.",
        options: ["devons", "dois", "doit"],
        answer: 0,
        whyDarija: "Nous + devons: nous devons travailler.",
        whyEn: "Nous + devons: nous devons travailler.",
      },
      {
        q: "Il ne faut pas ___ en retard à l'entretien.",
        options: ["arriver", "arrive", "arrivons"],
        answer: 0,
        whyDarija: "Il faut + infinitif, hta f négation: il ne faut pas arriver.",
        whyEn: "Il faut + infinitive, also in the negative: il ne faut pas arriver.",
      },
    ],
  },
  {
    id: "negation-complete",
    titleFr: "La négation complète",
    titleDarija: "Négation kamla: ne…plus, jamais, rien, personne, aucun",
    titleEn: "Complete negation (no longer, never, nothing, nobody)",
    emoji: "🚫",
    introDarija:
      "Négation machi ghir ne…pas: ne…plus (ma b9ach), ne…jamais (abadan), ne…rien (walo), ne…personne (hta wahed), ne…aucun (hta wahed/hta haja). W f oral, ne kayti7 bzaf: je sais pas!",
    introEn:
      "Negation is not only ne…pas: ne…plus (no longer), ne…jamais (never), ne…rien (nothing), ne…personne (nobody), ne…aucun (none/not any). And in speech, ne often drops: je sais pas!",
    blocks: [
      {
        heading: "Ne…plus, ne…jamais",
        lines: [
          "Je ne fume plus. — ma b9itch kankmi / I don't smoke anymore",
          "Il ne vient jamais le dimanche. — ma kayjich abadan nhar lhad / He never comes on Sunday",
          "Elle n'a plus d'argent. — ma b9a 3ndha flouss / She has no money left",
          "⚠️ Plus/jamais kayjiw ba3d l verbe conjugé, bhal pas: je ne sais plus.",
        ],
      },
      {
        heading: "Ne…rien, ne…personne, ne…aucun",
        lines: [
          "Je ne vois rien. — ma kanchef walo / I don't see anything",
          "Il n'y a personne ici. — ma kayn hta wahed hna / There is nobody here",
          "Je n'ai aucun problème. — ma 3ndi hta mochkil / I have no problem at all",
          "Rien w personne y9edrou ykounou sujet: Rien n'est impossible. Personne ne sait. — walo ma mosta7il, hta wahed ma 3aref",
        ],
      },
      {
        heading: "Au passé composé w f oral",
        lines: [
          "Je n'ai rien mangé. — ma klit walo (rien bin auxiliaire w participe)",
          "Je n'ai vu personne. — ma cheft hta wahed (personne ba3d participe!)",
          "F oral: je sais pas, j'ai rien vu, y'a personne — ne kayti7, walakin lma3na kayba9a négatif.",
          "💡 Article ba3d négation kaywelli de: je n'ai plus d'argent, je n'ai aucun ami.",
        ],
      },
    ],
    table: {
      caption: "Négations",
      rows: [
        ["ne…pas", "je ne sais pas = ma 3reftch"],
        ["ne…plus", "je ne fume plus = ma b9itch kankmi"],
        ["ne…jamais", "il ne vient jamais = abadan"],
        ["ne…rien", "je ne vois rien = walo"],
        ["ne…personne", "il n'y a personne = hta wahed"],
        ["ne…aucun(e)", "aucun problème = hta mochkil"],
      ],
    },
    questions: [
      {
        q: "Je ne travaille ___ le week-end, j'ai arrêté.",
        options: ["plus", "jamais de", "rien"],
        answer: 0,
        whyDarija: "Ma b9itch = ne…plus: je ne travaille plus le week-end.",
        whyEn: "No longer = ne…plus: je ne travaille plus le week-end.",
      },
      {
        q: "Il ne boit ___ de café, il déteste ça.",
        options: ["plus hier", "jamais", "personne"],
        answer: 1,
        whyDarija: "Abadan = ne…jamais: il ne boit jamais de café.",
        whyEn: "Never = ne…jamais: il ne boit jamais de café.",
      },
      {
        q: "Tu vois quelque chose ? — Non, je ne vois ___.",
        options: ["personne", "rien", "aucun"],
        answer: 1,
        whyDarija: "Walo (haja) = rien: je ne vois rien.",
        whyEn: "Nothing (a thing) = rien: je ne vois rien.",
      },
      {
        q: "Il n'y a ___ dans la salle, elle est vide.",
        options: ["rien", "personne", "jamais"],
        answer: 1,
        whyDarija: "Hta wahed (bnadem) = personne: il n'y a personne.",
        whyEn: "Nobody (a person) = personne: il n'y a personne.",
      },
      {
        q: "Je n'ai ___ problème avec ce travail.",
        options: ["aucun", "personne", "rien de"],
        answer: 0,
        whyDarija: "Hta mochkil = aucun + nom masculin: aucun problème.",
        whyEn: "No problem at all = aucun + masculine noun: aucun problème.",
      },
      {
        q: "Hier, je n'ai ___ mangé, j'étais malade.",
        options: ["personne", "rien", "jamais de"],
        answer: 1,
        whyDarija: "F passé composé, rien kayji bin auxiliaire w participe: je n'ai rien mangé.",
        whyEn: "In the passé composé, rien goes between auxiliary and participle: je n'ai rien mangé.",
      },
    ],
  },
];

/** 28 core lessons + 14 level lessons (A2/B1/B2), level-tagged. */
export const grammarLessons: GrammarLesson[] = [
  ...coreGrammarLessons,
  ...levelGrammarLessons.map((l) => ({ ...l, level: levelGrammarLevel[l.id] })),
];

export const verbTables: VerbTable[] = [
  { verb: "être", darija: "koun (ana, nta...)", english: "to be", forms: ["suis", "es", "est", "sommes", "êtes", "sont"] },
  { verb: "avoir", darija: "3ndi (l'milk)", english: "to have", forms: ["ai", "as", "a", "avons", "avez", "ont"] },
  { verb: "aller", darija: "mcha", english: "to go", forms: ["vais", "vas", "va", "allons", "allez", "vont"] },
  { verb: "faire", darija: "dar / swwb", english: "to do, to make", forms: ["fais", "fais", "fait", "faisons", "faites", "font"] },
  { verb: "pouvoir", darija: "9der", english: "can, to be able to", forms: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"] },
  { verb: "vouloir", darija: "bgha", english: "to want", forms: ["veux", "veux", "veut", "voulons", "voulez", "veulent"] },
  { verb: "parler", darija: "hder", english: "to speak, to talk", forms: ["parle", "parles", "parle", "parlons", "parlez", "parlent"] },
  { verb: "manger", darija: "kla", english: "to eat", forms: ["mange", "manges", "mange", "mangeons", "mangez", "mangent"] },
  { verb: "habiter", darija: "sken", english: "to live (in a place)", forms: ["habite", "habites", "habite", "habitons", "habitez", "habitent"] },
  { verb: "travailler", darija: "khdem", english: "to work", forms: ["travaille", "travailles", "travaille", "travaillons", "travaillez", "travaillent"] },
  { verb: "venir", darija: "ja", english: "to come", forms: ["viens", "viens", "vient", "venons", "venez", "viennent"] },
  { verb: "prendre", darija: "khed / khda", english: "to take", forms: ["prends", "prends", "prend", "prenons", "prenez", "prennent"] },
];
