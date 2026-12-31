import type { AnimeSessionResult } from "./anime-city";
import { seededRng, shuffleSeeded } from "./anime-city";

/**
 * Grammar Pont Néon — pure logic + authored daily-life grammar items.
 *
 * Build a neon bridge block by block: a correct grammar block is placed,
 * a wrong one cracks the bridge and the next attempt is always a fresh
 * item (no prompt repeats in a session). Objective checking only:
 * no speaking, typing, self-grading or synthetic voice.
 */

export const PONT_DISTRICT_ID = "pont";
export const PONT_PROGRESS_KEY = "frenchy-pont-v1";
export const PONT_MAX_INTEGRITY = 3;
export const PONT_COMBO_FOR_CHARGE = 3;

export type PontCategory =
  | "articles" | "pronouns" | "prepositions" | "negation"
  | "possessives" | "connectors" | "boss";

export interface PontLevel {
  id: string;
  category: PontCategory;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  missionDarija: string;
  missionEn: string;
  missionFr: string;
  /** simple-French rule shown as feedback in français facile mode */
  ruleFr: string;
  /** blocks needed to cross */
  target: number;
  boss: boolean;
  color: string;
}

export const PONT_LEVELS: PontLevel[] = [
  { id: "pont-articles", category: "articles", titleFr: "Les Articles", titleDarija: "أدوات التعريف والتنكير", titleEn: "Articles", missionDarija: "حط الكلمة الصغيرة الصحيحة قبل الاسم", missionEn: "Place the right little word before the noun", missionFr: "Place le bon petit mot avant le nom", ruleFr: "Regarde le nom : masculin ou féminin, singulier ou pluriel, connu ou nouveau.", target: 8, boss: false, color: "#4cc9f0" },
  { id: "pont-pronoms", category: "pronouns", titleFr: "Les Pronoms", titleDarija: "الضمائر", titleEn: "Pronouns", missionDarija: "عوّض الاسم بالضمير الصحيح", missionEn: "Replace the noun with the right pronoun", missionFr: "Remplace le nom par le bon pronom", ruleFr: "Qui fait l'action ? Qui reçoit l'action ? Le pronom change selon la place.", target: 8, boss: false, color: "#f72585" },
  { id: "pont-prepositions", category: "prepositions", titleFr: "Les Prépositions", titleDarija: "حروف الجر", titleEn: "Prepositions", missionDarija: "اختار حرف الجر اللي كيربط الجملة", missionEn: "Choose the preposition that links the sentence", missionFr: "Choisis la préposition qui relie la phrase", ruleFr: "Lieu, temps, moyen : chaque situation a sa préposition.", target: 8, boss: false, color: "#ffd166" },
  { id: "pont-negation", category: "negation", titleFr: "La Négation", titleDarija: "النفي", titleEn: "Negation", missionDarija: "كمّل النفي بالكلمة الصحيحة", missionEn: "Complete the negation with the right word", missionFr: "Complète la négation avec le bon mot", ruleFr: "Pas, plus, jamais, rien, personne : chaque négation dit quelque chose de différent.", target: 8, boss: false, color: "#06d6a0" },
  { id: "pont-possessifs", category: "possessives", titleFr: "Les Possessifs", titleDarija: "كلمات الملكية", titleEn: "Possessives", missionDarija: "بيّن ديال من هاد الحاجة", missionEn: "Show who the thing belongs to", missionFr: "Montre à qui appartient la chose", ruleFr: "Le possessif s'accorde avec la chose, pas avec la personne.", target: 8, boss: false, color: "#c77dff" },
  { id: "pont-connecteurs", category: "connectors", titleFr: "Les Connecteurs", titleDarija: "كلمات الربط", titleEn: "Connectors", missionDarija: "ربط جوج أفكار بالكلمة الصحيحة", missionEn: "Link two ideas with the right word", missionFr: "Relie deux idées avec le bon mot", ruleFr: "Cause, conséquence, opposition ou ordre : choisis le lien logique.", target: 8, boss: false, color: "#fb8500" },
  { id: "pont-boss", category: "boss", titleFr: "Boss du Pont", titleDarija: "زعيم القنطرة", titleEn: "Bridge Boss", missionDarija: "كلشي مخلط: عبّر القنطرة الكبيرة", missionEn: "Everything mixed: cross the big bridge", missionFr: "Tout est mélangé : traverse le grand pont", ruleFr: "Lis toute la phrase, cherche l'indice, puis choisis la forme qui va avec.", target: 10, boss: true, color: "#e63946" },
];

export interface PontItem {
  id: string;
  levelId: string;
  category: PontCategory;
  /** French scene label, kept separate from help languages */
  contextFr: string;
  before: string;
  after: string;
  correct: string;
  /** near-miss distractors: same family, wrong gender/number/logic */
  distractors: [string, string, string];
  /** pure Darija in Arabic script, no Latin letters */
  whyDarija: string;
  whyEn: string;
}

export interface PontRound extends PontItem {
  promptFr: string;
  fullFr: string;
  choices: string[];
}

type Raw = [string, string, string, [string, string, string], string, string, string];
// [before, correct, after, distractors, whyDarija, whyEn, contextFr]

const RAW: Record<string, Raw[]> = {
  "pont-articles": [
    ["Je voudrais", "un", "croissant, s'il vous plaît.", ["une", "le", "des"], "الاسم مذكر وكنطلبو واحد ما معروفش، فكنستعملو أداة النكرة ديال المذكر.", "Masculine noun, one new thing: un.", "À la boulangerie"],
    ["Elle achète", "une", "baguette pour le dîner.", ["un", "le", "des"], "الاسم مؤنث وكنهدرو على وحدة جديدة، فالأداة كتكون ديال المؤنث.", "Feminine noun, one new thing: une.", "À la boulangerie"],
    ["", "Le", "train que je prends arrive à huit heures.", ["Un", "La", "Les"], "كنهدرو على قطار معروف ومحدد، والاسم مذكر مفرد، فكنستعملو أداة التعريف ديال المذكر.", "A specific, known masculine noun: le.", "À la gare"],
    ["Je ne bois pas", "de", "café le soir.", ["du", "le", "un"], "من بعد النفي، أداة الجزء كتولي كلمة وحدة بسيطة بلا تعريف.", "After a negation, du/un becomes de.", "À la maison"],
    ["Il y a", "des", "pommes sur la table.", ["de", "du", "la"], "الاسم جمع وما معروفش بالضبط، فكنستعملو أداة النكرة ديال الجمع.", "Plural, not specific: des.", "À la maison"],
    ["Je bois", "de l'", "eau tous les matins.", ["du", "des", "le"], "الاسم مؤنث وكيبدا بحرف متحرك، وكنهدرو على كمية ما محددةش.", "Some water: de l' before a vowel.", "Le matin"],
    ["", "Les", "enfants jouent dans le parc.", ["Le", "La", "Du"], "الاسم جمع ومعروف، فأداة التعريف كتكون ديال الجمع.", "Known plural noun: les.", "Au parc"],
    ["C'est", "l'", "école de mon quartier.", ["le", "la", "les"], "الاسم كيبدا بحرف متحرك، فأداة التعريف كتختصر وكتلصق فيه.", "Before a vowel, le/la becomes l'.", "Dans le quartier"],
    ["Je mange", "du", "riz avec du poulet.", ["de la", "des", "une"], "الاسم مذكر وكنهدرو على كمية منو، ماشي عليه كامل.", "Some rice (masculine): du.", "Au déjeuner"],
    ["Elle prend", "le", "bus pour aller au travail.", ["la", "les", "du"], "وسيلة النقل المعروفة والاسم مذكر مفرد، فكنستعملو أداة التعريف.", "The usual bus: le bus.", "En ville"],
    ["Nous cherchons", "un", "appartement près de la gare.", ["une", "des", "du"], "الاسم مذكر وكنقلبو على واحد ما زال ما معروفش.", "One flat, not known yet: un.", "Le logement"],
    ["", "La", "sœur de Lina habite à Lyon.", ["Le", "Les", "Du"], "الاسم مؤنث مفرد ومعروف، فأداة التعريف كتكون ديال المؤنث.", "Known feminine singular: la.", "La famille"],
    ["Il n'y a pas", "de", "lait dans le frigo.", ["du", "le", "un"], "من بعد النفي ما كنبقاوش نستعملو أداة الجزء ولا النكرة.", "After pas, use de.", "À la maison"],
    ["Vous avez", "des", "questions ?", ["du", "de la", "une"], "الاسم جمع، فالأداة خاصها تكون ديال الجمع حتى هي.", "Plural noun needs a plural article: des.", "En cours"],
  ],
  "pont-pronoms": [
    ["", "Je", "habite à Épinay et je travaille à Paris.", ["Tu", "Il", "Nous"], "الفعل مصرف مع المتكلم، وباقي الجملة كيهدر على نفس الشخص.", "The verb and the rest of the sentence are about me: je.", "Se présenter"],
    ["Tu connais Lina ? Oui, je", "la", "connais bien.", ["le", "lui", "les"], "الضمير كيعوض بنت وحدة وهي اللي كتوقع عليها المعرفة مباشرة.", "Direct object, feminine singular: la.", "Les amis"],
    ["Adam est fatigué,", "il", "rentre tôt ce soir.", ["ils", "nous", "vous"], "كنهدرو على رجل واحد غائب، والفعل مصرف مع المفرد.", "One man, third person singular: il.", "Le soir"],
    ["Je téléphone à ma mère, je", "lui", "parle tous les dimanches.", ["la", "le", "leur"], "كنهدر مع شخص واحد، والفعل كيطلب حرف جر قبل الشخص.", "Parler à quelqu'un: lui for one person.", "La famille"],
    ["Nous", "nous", "levons à six heures.", ["vous", "se", "me"], "الفعل انعكاسي والفاعل هو حنا، فالضمير خاصو يكون ديال حنا.", "Reflexive with nous: nous nous levons.", "Le matin"],
    ["Les enfants sont là, je", "les", "vois dans le parc.", ["le", "la", "lui"], "الضمير كيعوض مجموعة ديال الدراري وكيوقع عليهم الفعل مباشرة.", "Direct object, plural: les.", "Au parc"],
    ["", "Vous", "êtes prêts pour l'entretien ?", ["Tu", "Nous", "Ils"], "الفعل مصرف مع صيغة الاحترام ولا الجمع ديال المخاطب.", "Êtes goes with vous.", "L'entretien"],
    ["Ce sac est à moi, il est à", "moi", ".", ["je", "me", "mon"], "من بعد حرف الجر كنستعملو الضمير القوي، ماشي ضمير الفاعل.", "After à, use the strong pronoun: moi.", "Les affaires"],
    ["Elle se lève tôt et", "elle", "prépare le petit déjeuner.", ["elles", "nous", "vous"], "الفاعل باقي هو نفس البنت، والفعل مصرف مع المفرد المؤنث.", "Same subject, feminine singular: elle.", "Le matin"],
    ["Je donne le livre à Adam, je", "lui", "donne le livre.", ["le", "la", "les"], "الكتاب هو اللي كيتعطى، والشخص اللي كياخدو كنعوضوه بضمير غير مباشر.", "Giving to him: lui.", "Les amis"],
    ["Tu te couches tard, mais", "moi", ", je me couche tôt.", ["me", "mon", "tu"], "كنقارنو بين جوج أشخاص، فكنستعملو الضمير القوي باش نأكدو على المتكلم.", "Contrast: mais moi, je…", "Le soir"],
    ["On", "se", "retrouve devant la gare à midi.", ["nous", "vous", "me"], "مع هاد الفاعل، الضمير الانعكاسي كيكون بحال ديال الغائب المفرد.", "On se retrouve: reflexive se.", "Rendez-vous"],
    ["Je ne connais pas ces gens, je ne", "les", "connais pas.", ["le", "la", "lui"], "كنعوضو مجموعة ديال الناس وكيوقع عليهم الفعل مباشرة.", "These people, direct object plural: les.", "En ville"],
    ["Lina et moi,", "nous", "prenons le train ensemble.", ["vous", "ils", "je"], "الفاعل فيه أنا وشخص آخر، فهو بحال حنا.", "Lina and I = nous.", "À la gare"],
  ],
  "pont-prepositions": [
    ["Je vais", "au", "travail en bus.", ["à la", "du", "en"], "المكان مذكر ومعروف، وحرف الجر كيندمج مع أداة التعريف ديال المذكر.", "À + le = au travail.", "Le travail"],
    ["Elle habite", "en", "France depuis deux ans.", ["à", "chez", "sur"], "مع البلدان المؤنثة كنستعملو حرف الجر الخاص بالبلدان.", "Countries (feminine): en France.", "Le logement"],
    ["Je suis", "chez", "le médecin, j'attends mon tour.", ["à", "en", "sur"], "ملي كنكونو عند شخص في بلاصة خدمتو ولا دارو، كنستعملو هاد الحرف.", "At someone's place: chez le médecin.", "Chez le médecin"],
    ["Le train part", "à", "huit heures.", ["en", "de", "pour"], "مع الساعة بالضبط كنستعملو هاد حرف الجر.", "Clock time: à huit heures.", "À la gare"],
    ["Je travaille", "de", "lundi à vendredi.", ["à", "en", "chez"], "البداية ديال المدة كتكون بهاد الحرف، والنهاية بحرف آخر.", "From… to…: de lundi à vendredi.", "Le travail"],
    ["J'ai acheté ce cadeau", "pour", "l'anniversaire de Lina.", ["par", "avec", "sans"], "الهدية موجهة لمناسبة معينة، فكنبينو الهدف بهاد الحرف.", "Purpose: pour l'anniversaire.", "Les amis"],
    ["Je ne mets jamais de sucre, je bois mon thé", "sans", "sucre.", ["avec", "pour", "chez"], "الجملة الأولى كتقول ما كاينش السكر، فالحرف خاصو يبين الغياب.", "No sugar at all: sans sucre.", "À la maison"],
    ["Je pose les clés", "sur", "la table, on les voit bien.", ["sous", "entre", "chez"], "المفاتيح فوق الطاولة وباينين، فالحرف كيبين الفوق.", "On top of the table: sur.", "À la maison"],
    ["Je rentre", "à", "pied quand il fait beau.", ["en", "de", "par"], "المشي على الرجلين عندو تعبير ثابت بهاد حرف الجر.", "Fixed phrase: à pied.", "En ville"],
    ["Elle voyage", "en", "train tous les week-ends.", ["à", "chez", "dans"], "مع وسائل النقل اللي كندخلو ليها كنستعملو هاد الحرف.", "Transport you get into: en train.", "Le voyage"],
    ["Nous mangeons", "au", "restaurant ce soir, on a réservé.", ["à la", "du", "en"], "المكان مذكر ومعروف، فحرف الجر كيندمج مع أداة التعريف.", "À + le = au restaurant.", "Au restaurant"],
    ["Il travaille", "de", "nuit le week-end.", ["à", "en", "par"], "الخدمة في الليل عندها تعبير ثابت بهاد الحرف.", "Fixed phrase: de nuit.", "Le travail"],
    ["Je vais lui demander un congé, je parle", "à", "mon patron demain.", ["de", "sur", "sans"], "كنهدر مع المدير مباشرة، ماشي عليه، فالحرف كيبين الشخص اللي كنوجه ليه الكلام.", "Speaking to him: parler à.", "Le travail"],
    ["Le magasin est fermé", "le", "dimanche.", ["en", "de", "pour"], "مع أيام الأسبوع اللي كيتعاودو كل سيمانة كنستعملو أداة التعريف.", "Every Sunday: le dimanche.", "Les courses"],
  ],
  "pont-negation": [
    ["Je ne vois", "rien", "dans le frigo, il est vide.", ["pas", "personne", "plus"], "الثلاجة خاوية، فالنفي كيخص الحوايج ماشي الأشخاص.", "No thing at all: rien.", "À la maison"],
    ["Il n'y a", "personne", "dans la salle, tout le monde est parti.", ["rien", "pas", "jamais"], "القاعة خاوية من الناس، فالنفي كيخص الأشخاص.", "No person at all: personne.", "Au travail"],
    ["Elle ne mange", "aucune", "viande, elle est végétarienne.", ["pas", "rien", "personne"], "النفي هنا كيشمل أي نوع، والاسم مؤنث مفرد فالكلمة كتوافق معاه.", "Not any meat: aucune viande.", "À table"],
    ["Je n'ai", "pas", "un euro sur moi, je paie par carte.", ["aucun", "rien", "jamais"], "كنأكدو بلي ما عندناش حتى مبلغ صغير، فالنفي العادي هو الصحيح.", "Not even one euro: pas un euro.", "À la caisse"],
    ["Il ne boit ni thé", "ni", "café.", ["et", "ou", "pas"], "النفي المزدوج كيرفض جوج حوايج بجوج، والكلمة كتتعاود قبل كل واحد.", "Neither… nor…: ni… ni…", "À la maison"],
    ["Je ne connais", "personne", "ici, je suis nouveau.", ["rien", "pas", "jamais"], "ما كنعرف حتى شخص في هاد البلاصة، فالنفي كيخص الأشخاص.", "I know nobody here: personne.", "En ville"],
    ["Tu ne manges", "rien", "ce matin ? Tu n'as pas faim ?", ["personne", "jamais", "aucun"], "السؤال على الأكل، فالنفي كيخص الحوايج اللي كتتكل.", "Eating nothing: rien.", "Le matin"],
    ["Chut ! Il ne fait", "pas", "de bruit maintenant, le bébé dort.", ["plus", "jamais", "rien"], "كنهدرو على هاد اللحظة بالضبط، فالنفي العادي هو المناسب.", "Right now: pas de bruit.", "À la maison"],
    ["Je ne vais", "jamais", "au marché le lundi, il est fermé ce jour-là chaque semaine.", ["pas", "plus", "rien"], "هادشي كيوقع كل سيمانة، فالنفي كيعني حتى مرة وحدة لا.", "Never, every week: jamais.", "Au marché"],
    ["Elle ne travaille", "plus", "ici, elle a changé de travail le mois dernier.", ["pas", "jamais", "rien"], "كانت خدامة هنا قبل ودابا سالات، فالنفي كيبين بلي الحال تبدل.", "No longer: plus.", "Le travail"],
    ["Je ne bois que de l'eau, je ne bois", "rien", "d'autre.", ["pas", "personne", "jamais"], "ما كنشرب حتى حاجة أخرى من غير الماء، فالنفي كيخص الحوايج.", "Nothing else: rien d'autre.", "À table"],
    ["Il n'a", "aucun", "ami à Paris, il vient d'arriver.", ["pas", "rien", "personne"], "ما عندو حتى صديق واحد، والاسم مذكر مفرد فالكلمة كتوافق معاه.", "Not a single friend: aucun ami.", "En ville"],
    ["Aujourd'hui, nous ne sommes", "pas", "en retard, le train est à l'heure.", ["plus", "jamais", "rien"], "كنهدرو على اليوم بالضبط، فالنفي العادي هو الصحيح.", "Today: pas en retard.", "À la gare"],
    ["Ne", "sois", "pas en retard demain !", ["es", "être", "suis"], "هادي صيغة الأمر مع النفي، والفعل كيتصرف بصيغة خاصة.", "Imperative with negation: ne sois pas.", "Le travail"],
  ],
  "pont-possessifs": [
    ["Je cherche", "mes", "clés, je ne les trouve pas.", ["mon", "ma", "notre"], "الحاجة جمع وديالي، فكلمة الملكية خاصها تكون ديال الجمع.", "My keys (plural): mes.", "À la maison"],
    ["Elle a perdu", "son", "sac dans le train.", ["sa", "ses", "notre"], "الحاجة مذكر مفرد، فكلمة الملكية كتوافق مع الحاجة ماشي مع مولاتها.", "Her bag: son sac (agrees with sac).", "À la gare"],
    ["Nous habitons dans", "notre", "appartement depuis mars.", ["nos", "sa", "mes"], "الحاجة مفرد وديالنا حنا، فالكلمة كتكون مفردة.", "Our flat (singular): notre.", "Le logement"],
    ["Vous avez", "vos", "papiers pour le rendez-vous ?", ["votre", "son", "notre"], "الأوراق جمع وديالك بصيغة الاحترام، فالكلمة خاصها تكون ديال الجمع.", "Your papers (plural): vos.", "L'administration"],
    ["Les enfants rangent", "leurs", "jouets avant de manger.", ["leur", "son", "notre"], "المالكين جمع والحاجة جمع، فالكلمة كتكون جمع بجوج.", "Their toys: leurs.", "À la maison"],
    ["Tu peux me prêter", "ton", "stylo, s'il te plaît ?", ["ta", "tes", "ma"], "الحاجة مذكر مفرد وديالك، فالكلمة كتوافق مع الحاجة.", "Your pen (masculine): ton.", "En cours"],
    ["Lina prend", "son", "vélo pour aller au travail.", ["sa", "ses", "mes"], "الحاجة مذكر، فحتى لو المالكة بنت، الكلمة كتبقى ديال المذكر.", "Her bike: son vélo.", "En ville"],
    ["Je téléphone à", "ma", "mère tous les soirs.", ["mon", "mes", "notre"], "الشخص مؤنث مفرد وديالي، فالكلمة كتكون ديال المؤنث المفرد.", "My mother: ma mère.", "La famille"],
    ["Il a oublié", "sa", "carte Navigo à la maison.", ["son", "ses", "mes"], "الحاجة مؤنث مفرد، فكلمة الملكية كتوافق معاها.", "His card: sa carte.", "Les transports"],
    ["Nous avons fini", "notre", "travail, on peut partir.", ["nos", "sa", "leurs"], "الحاجة مفرد وديالنا، فالكلمة مفردة حتى هي.", "Our work (singular): notre.", "Le travail"],
    ["Écrivez", "votre", "nom ici, s'il vous plaît.", ["vos", "sa", "mes"], "الحاجة مفرد وبصيغة الاحترام، فالكلمة كتكون مفردة.", "Your name (formal, singular): votre.", "L'administration"],
    ["Adam et Lina invitent", "leurs", "amis samedi.", ["leur", "son", "notre"], "المالكين جوج والأصدقاء جمع، فالكلمة جمع.", "Their friends: leurs amis.", "Les amis"],
    ["Tu as vu", "mon", "téléphone ? Je le cherche partout.", ["ma", "mes", "sa"], "الحاجة مذكر مفرد وديالي، فالكلمة ديال المذكر المفرد.", "My phone: mon téléphone.", "À la maison"],
    ["Elle met", "ses", "chaussures avant de sortir.", ["son", "sa", "notre"], "الحاجة جمع وديالها، فالكلمة خاصها تكون ديال الجمع.", "Her shoes (plural): ses.", "Le matin"],
  ],
  "pont-connecteurs": [
    ["Je suis fatigué", "mais", "je continue le travail.", ["parce que", "donc", "ensuite"], "كاين تعارض بين التعب والاستمرار، فكلمة الربط كتبين هاد التعارض.", "Contrast: mais.", "Le travail"],
    ["Je prends le bus", "parce que", "il pleut.", ["mais", "donc", "ensuite"], "الجملة الثانية هي السبب ديال الأولى، فكنبينو السبب.", "Reason: parce que.", "En ville"],
    ["Il a raté le train,", "donc", "il arrive en retard.", ["mais", "parce que", "avant"], "الجملة الثانية هي النتيجة ديال الأولى، فكنبينو النتيجة.", "Result: donc.", "À la gare"],
    ["D'abord je me lève,", "ensuite", "je prends mon petit déjeuner.", ["parce que", "mais", "avant"], "كنرتبو الأحداث واحد مور واحد، فالكلمة كتبين الترتيب.", "Sequence: d'abord… ensuite…", "Le matin"],
    ["", "Quand", "je rentre à la maison, je cuisine.", ["Mais", "Donc", "Parce que"], "الجملة كتبين الوقت اللي كيوقع فيه الحدث الثاني.", "Time: quand je rentre…", "À la maison"],
    ["Je veux ce travail", "parce que", "je suis motivé.", ["mais", "donc", "ensuite"], "الدافع هو السبب، فكلمة الربط كتقدم السبب.", "Reason: parce que.", "L'entretien"],
    ["Elle parle lentement,", "donc", "tout le monde comprend.", ["mais", "parce que", "avant"], "الفهم هو نتيجة الكلام بشوية، فكنبينو النتيجة.", "Result: donc.", "En cours"],
    ["Je ne sors pas", "parce que", "il fait très froid.", ["mais", "ensuite", "donc"], "البرد هو سبب عدم الخروج، فكنقدمو السبب.", "Reason: parce que.", "En ville"],
    ["", "Après", "le travail, le soir, je vais au marché.", ["Parce que", "Mais", "Donc"], "الحدث كيوقع من بعد الخدمة، فالكلمة كتبين الترتيب في الوقت.", "After work: après.", "Le soir"],
    ["Je suis en retard", "parce que", "le train était en panne.", ["mais", "donc", "ensuite"], "عطل القطار هو سبب التأخير، فكنبينو السبب.", "Reason: parce que.", "À la gare"],
    ["Il travaille beaucoup,", "donc", "il gagne bien sa vie.", ["mais", "parce que", "avant"], "الربح الجيد نتيجة الخدمة بزاف، فكنبينو النتيجة.", "Result: donc.", "Le travail"],
    ["", "Quand", "tu arrives, appelle-moi.", ["Mais", "Donc", "Parce que"], "الاتصال خاصو يكون في وقت الوصول، فالكلمة كتبين الوقت.", "When you arrive: quand.", "Les amis"],
    ["Je prends un parapluie", "parce que", "il va pleuvoir.", ["mais", "donc", "ensuite"], "المطر المتوقع هو سبب أخذ المظلة، فكنقدمو السبب.", "Reason: parce que.", "En ville"],
    ["Elle est malade,", "donc", "elle reste à la maison aujourd'hui.", ["mais", "parce que", "avant"], "البقاء في الدار نتيجة المرض، فكنبينو النتيجة.", "Result: donc.", "À la maison"],
  ],
  "pont-boss": [
    ["Tu vas au marché ? Oui, j'", "y", "vais maintenant.", ["en", "le", "lui"], "الضمير كيعوض مكان مذكور قبل، وكيجي قبل الفعل.", "Place pronoun: j'y vais.", "Au marché"],
    ["Tu veux du pain ? Oui, j'", "en", "veux un morceau.", ["y", "le", "lui"], "الضمير كيعوض كمية من حاجة مذكورة قبل.", "Quantity pronoun: j'en veux.", "À la boulangerie"],
    ["C'est le collègue", "qui", "m'aide souvent.", ["que", "dont", "où"], "الزميل هو اللي كيدير الفعل، فهو فاعل الجملة الثانية.", "Subject relative: qui.", "Le travail"],
    ["Le film", "que", "je regarde est intéressant.", ["qui", "dont", "où"], "الفيلم هو اللي كيوقع عليه المشاهدة، فهو مفعول به.", "Object relative: que.", "Le soir"],
    ["", "Cette", "maison est près de la gare.", ["Ce", "Cet", "Ces"], "الاسم مؤنث مفرد وكنشيرو ليه، فكلمة الإشارة كتوافق معاه.", "This house (feminine): cette.", "Le logement"],
    ["", "Quelle", "heure est-il ?", ["Quel", "Quelles", "Qui"], "كنسولو على الساعة والاسم مؤنث مفرد، فكلمة السؤال كتوافق معاه.", "What time: quelle heure.", "En ville"],
    ["Je connais la ville", "où", "il habite.", ["qui", "que", "dont"], "المدينة مكان، فكلمة الربط كتبين المكان.", "Place relative: où.", "En ville"],
    ["C'est un travail", "dont", "je suis fier.", ["qui", "que", "où"], "الفعل كيطلب حرف جر قبل الحاجة، فكلمة الربط كتعوض داك التركيب كامل.", "Fier de → dont.", "Le travail"],
    ["", "Tous", "les jours, je prends le train à sept heures.", ["Tout", "Toute", "Toutes"], "الاسم مذكر جمع وكنهدرو عليهم كاملين، فالكلمة كتوافق مع الجمع المذكر.", "Every day: tous les jours.", "Les transports"],
    ["Il y a", "quelque", "chose dans mon sac.", ["quel", "chaque", "tout"], "كاينة حاجة ما معروفاش بالضبط، فالتعبير ثابت بهاد الكلمة.", "Something: quelque chose.", "Les affaires"],
    ["", "Chaque", "étudiant a un livre.", ["Tous", "Tout", "Ces"], "كنهدرو على كل واحد بوحدو، والاسم مفرد من بعد الكلمة.", "Each student: chaque + singular.", "En cours"],
    ["Je n'ai pas d'argent, je n'ai", "rien", "sur moi.", ["personne", "aucun", "jamais"], "النفي كيخص الحوايج والفلوس، ماشي الأشخاص.", "Nothing on me: rien.", "À la caisse"],
    ["Tu connais ce restaurant ? Oui, je", "le", "connais bien.", ["la", "lui", "y"], "الضمير كيعوض مكان مذكر وكيوقع عليه الفعل مباشرة.", "Direct object masculine: le.", "Au restaurant"],
    ["Elle parle à son patron, elle", "lui", "parle de son horaire.", ["le", "la", "y"], "كنهدرو مع شخص واحد، فالضمير غير مباشر.", "Speaking to him: lui.", "Le travail"],
    ["Nous allons chez Lina, nous", "y", "allons en bus.", ["en", "le", "lui"], "الضمير كيعوض مكان مذكور قبل الجملة.", "Place pronoun: nous y allons.", "Les amis"],
    ["", "Cet", "appartement est petit mais lumineux.", ["Ce", "Cette", "Ces"], "الاسم مذكر مفرد وكيبدا بحرف متحرك، فكلمة الإشارة عندها صيغة خاصة.", "Before a vowel, masculine: cet.", "Le logement"],
  ],
};

export const PONT_ITEMS: PontItem[] = PONT_LEVELS.flatMap((level) =>
  (RAW[level.id] ?? []).map((raw, i) => ({
    id: `pont:${level.category}:${i + 1}`,
    levelId: level.id,
    category: level.category,
    before: raw[0],
    correct: raw[1],
    after: raw[2],
    distractors: raw[3],
    whyDarija: raw[4],
    whyEn: raw[5],
    contextFr: raw[6],
  })),
);

export function pontLevel(levelId: string): PontLevel {
  return PONT_LEVELS.find((l) => l.id === levelId) ?? PONT_LEVELS[0];
}

export function pontItemsFor(levelId: string): PontItem[] {
  return PONT_ITEMS.filter((item) => item.levelId === levelId);
}

function joinFr(before: string, word: string, after: string): string {
  const left = before ? (before.endsWith("'") ? before : `${before} `) : "";
  const glue = word.endsWith("'") ? "" : " ";
  const right = after.startsWith(",") || after.startsWith(".") ? after : `${glue}${after}`;
  return `${left}${word}${right}`.replace(/\s+/g, " ").trim();
}

/**
 * Build a session queue for a level: the whole pool, seeded shuffle,
 * choices shuffled. No prompt repeats — wrong answers consume their
 * item and the retry is the next fresh item in the queue.
 */
export function buildPontSession(
  levelId: string,
  opts: { seed?: number; excludeIds?: string[] } = {},
): PontRound[] {
  const rng = seededRng(opts.seed ?? Date.now());
  const excluded = new Set(opts.excludeIds ?? []);
  const pool = pontItemsFor(levelId).filter((item) => !excluded.has(item.id));
  return shuffleSeeded(pool, rng).map((item) => ({
    ...item,
    promptFr: joinFr(item.before, "___", item.after),
    fullFr: joinFr(item.before, item.correct, item.after),
    choices: shuffleSeeded([item.correct, ...item.distractors], rng),
  }));
}

/* ---------------- missions, specials, stars ---------------- */

export interface PontStats {
  correct: number;
  wrong: number;
  bestCombo: number;
  specialsUsed: number;
  integrityLeft: number;
  cleared: boolean;
}

export interface PontMission {
  id: string;
  labelDarija: string;
  labelEn: string;
  labelFr: string;
  done: (stats: PontStats) => boolean;
}

export const PONT_MISSIONS: PontMission[] = [
  { id: "combo-3", labelDarija: "دير سلسلة ديال ثلاثة صحاح", labelEn: "Land a combo of 3", labelFr: "Fais un combo de 3", done: (s) => s.bestCombo >= 3 },
  { id: "intact", labelDarija: "سالي بلا حتى تشقق", labelEn: "Finish with no cracks", labelFr: "Finis sans fissure", done: (s) => s.cleared && s.wrong === 0 },
  { id: "special", labelDarija: "استعمل قوة خاصة وحدة", labelEn: "Use one special power", labelFr: "Utilise un pouvoir spécial", done: (s) => s.specialsUsed >= 1 },
];

export function pontMissionsDone(stats: PontStats): string[] {
  return PONT_MISSIONS.filter((m) => m.done(stats)).map((m) => m.id);
}

/** Charges earned so far: one per full combo of 3, minus what was spent. */
export function pontCharges(bestComboRun: number, spent: number): number {
  return Math.max(0, Math.floor(bestComboRun / PONT_COMBO_FOR_CHARGE) - spent);
}

export function pontStars(correct: number, total: number): number {
  if (correct === 0 || total === 0) return 0;
  const pct = correct / total;
  return pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
}

/** Session result for the shared Anime City chest. Wrong earns nothing. */
export function buildPontResult(args: {
  levelId: string;
  sessionId: string;
  correctIds: string[];
  wrongIds: string[];
  bestCombo: number;
  day: string;
}): AnimeSessionResult {
  const correctIds = [...new Set(args.correctIds)];
  const wrongIds = [...new Set(args.wrongIds)].filter((id) => !correctIds.includes(id));
  return {
    districtId: PONT_DISTRICT_ID,
    sessionId: args.sessionId,
    correctIds,
    wrongIds,
    correct: correctIds.length,
    total: correctIds.length + wrongIds.length,
    bestCombo: Math.max(0, args.bestCombo),
    day: args.day,
  };
}

/* ---------------- local progress (own key) ---------------- */

export interface PontProgress {
  /** index of the furthest unlocked level */
  unlocked: number;
  stars: Record<string, number>;
  best: Record<string, number>;
  cleared: string[];
}

export const emptyPontProgress: PontProgress = { unlocked: 0, stars: {}, best: {}, cleared: [] };

const num = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;

export function mergePontProgress(raw: unknown): PontProgress {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...emptyPontProgress };
  const r = raw as Partial<PontProgress>;
  const record = (v: unknown): Record<string, number> =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v as Record<string, unknown>)
            .filter(([k]) => PONT_LEVELS.some((l) => l.id === k))
            .map(([k, x]) => [k, num(x)])
            .filter(([, x]) => (x as number) > 0),
        )
      : {};
  const cleared = Array.isArray(r.cleared)
    ? [...new Set(r.cleared.filter((x): x is string => typeof x === "string" && PONT_LEVELS.some((l) => l.id === x)))]
    : [];
  const unlockedFromCleared = cleared.reduce(
    (max, id) => Math.max(max, PONT_LEVELS.findIndex((l) => l.id === id) + 1),
    0,
  );
  return {
    unlocked: Math.min(PONT_LEVELS.length - 1, Math.max(num(r.unlocked), unlockedFromCleared)),
    stars: record(r.stars),
    best: record(r.best),
    cleared,
  };
}

/** Record a finished run; clearing a level unlocks the next one. */
export function applyPontRun(
  prevRaw: unknown,
  run: { levelId: string; correct: number; total: number; cleared: boolean },
): PontProgress {
  const prev = mergePontProgress(prevRaw);
  const index = PONT_LEVELS.findIndex((l) => l.id === run.levelId);
  if (index < 0) return prev;
  const stars = run.cleared ? pontStars(run.correct, run.total) : 0;
  return {
    unlocked: run.cleared
      ? Math.min(PONT_LEVELS.length - 1, Math.max(prev.unlocked, index + 1))
      : prev.unlocked,
    stars: { ...prev.stars, [run.levelId]: Math.max(prev.stars[run.levelId] ?? 0, stars) },
    best: { ...prev.best, [run.levelId]: Math.max(prev.best[run.levelId] ?? 0, run.correct) },
    cleared: run.cleared ? [...new Set([...prev.cleared, run.levelId])] : prev.cleared,
  };
}

export function pontTotalStars(progress: PontProgress): number {
  return Object.values(progress.stars).reduce((a, b) => a + b, 0);
}
