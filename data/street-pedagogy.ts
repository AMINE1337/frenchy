// Street French pedagogy content: collocation families, repair phrases,
// one-minute fluency topics, micro-readings, minimal pairs, and can-do
// milestones. French taught stays French (Latin script). Every Darija field
// is pure Darija in Arabic script: no Latin letters and no French loanwords,
// so the learner always knows which language they are reading.

export interface CollocationItem {
  fr: string;
  meaningDarija: string;
  exampleFr: string;
}

export interface CollocationFamily {
  id: string;
  baseFr: string;
  titleDarija: string;
  noteDarija: string;
  items: CollocationItem[];
}

export interface RepairPhrase {
  id: string;
  fr: string;
  safeFr: string;
  meaningDarija: string;
  whenDarija: string;
}

export interface FluencyTopic {
  id: string;
  titleDarija: string;
  promptFr: string;
  startersFr: string[];
  keywordsFr: string[];
}

export interface MicroReading {
  id: string;
  kindDarija: string;
  titleDarija: string;
  textFr: string;
  questionDarija: string;
  optionsDarija: string[];
  answerIndex: number;
  explainDarija: string;
}

export interface MinimalPair {
  id: string;
  aFr: string;
  bFr: string;
  aMeaningDarija: string;
  bMeaningDarija: string;
  noteDarija: string;
}

export type CanDoSkill =
  | "register"
  | "contractions"
  | "vocab"
  | "speed"
  | "interaction"
  | "fluency";

export interface CanDoMilestone {
  id: string;
  titleDarija: string;
  descDarija: string;
  skill: CanDoSkill;
  target: number;
}

// ---------------------------------------------------------------------------
// 1) Collocation families: one base word, many everyday chunks built on it.
// Learn the whole chunk, not word by word.
// ---------------------------------------------------------------------------

export const collocationFamilies: CollocationFamily[] = [
  {
    id: "aller",
    baseFr: "aller",
    titleDarija: "عائلة الذهاب",
    noteDarija: "هاد الكلمة كتدخل في بزاف ديال الجمل اليومية، ماشي غير بمعنى نمشي من بلاصة لبلاصة.",
    items: [
      { fr: "j'y vais", meaningDarija: "أنا غادي دابا، كنمشي لهاد البلاصة", exampleFr: "Bon, j'y vais, à demain !" },
      { fr: "vas-y", meaningDarija: "زيد، بدا وكمل وما تخافش", exampleFr: "Vas-y, raconte, je t'écoute." },
      { fr: "allez !", meaningDarija: "يالله، تحرك وشجع راسك ولا غيرك", exampleFr: "Allez, on y va, on est en retard !" },
      { fr: "ça va aller", meaningDarija: "غادي يكون كلشي مزيان، ما تخافش", exampleFr: "Respire, ça va aller." },
      { fr: "aller chercher", meaningDarija: "يمشي يجيب شي حاجة ويرجع بيها", exampleFr: "Je vais chercher du pain." },
      { fr: "s'en aller", meaningDarija: "يمشي ويخلي البلاصة", exampleFr: "Il s'en va sans dire au revoir." },
      { fr: "comment ça va ?", meaningDarija: "كيف داير، لاباس عليك", exampleFr: "Salut, comment ça va aujourd'hui ?" },
    ],
  },
  {
    id: "faire",
    baseFr: "faire",
    titleDarija: "عائلة الفعل والصنع",
    noteDarija: "هاد الكلمة كتصنع عبارات كاملة، والمعنى كيتبدل على حساب الكلمة اللي معاها.",
    items: [
      { fr: "ça fait combien ?", meaningDarija: "شحال الثمن، شحال خاصني نخلص", exampleFr: "Ça fait combien, s'il vous plaît ?" },
      { fr: "ça se fait pas", meaningDarija: "هاد الشي ما كيدارش، عيب وما مقبولش", exampleFr: "Parler fort ici, ça se fait pas." },
      { fr: "faire attention", meaningDarija: "يرد البال ويحضي راسو", exampleFr: "Fais attention, la rue est glissante." },
      { fr: "faire exprès", meaningDarija: "يدير شي حاجة بالعاني وقاصدها", exampleFr: "Pardon, je l'ai pas fait exprès." },
      { fr: "se faire à", meaningDarija: "يتعود على شي حاجة جديدة بشوية بشوية", exampleFr: "Je me fais à ma nouvelle vie." },
      { fr: "faire semblant", meaningDarija: "يدير راسو بحال إلا، وهو ماشي بصح", exampleFr: "Il fait semblant de dormir." },
      { fr: "ça me fait plaisir", meaningDarija: "كيفرحني هاد الشي وكيعجبني", exampleFr: "Ça me fait plaisir de te voir." },
    ],
  },
  {
    id: "prendre",
    baseFr: "prendre",
    titleDarija: "عائلة الأخذ",
    noteDarija: "ماشي غير ناخد بيدي، كاين حتى ناخد الوقت وناخد موعد ونبدا نهضر قدام الناس.",
    items: [
      { fr: "prendre le temps", meaningDarija: "ياخد وقتو بلا زربة وبلا ضغط", exampleFr: "Prends le temps de réfléchir." },
      { fr: "prendre rendez-vous", meaningDarija: "يحدد موعد مع شي واحد", exampleFr: "Je dois prendre rendez-vous chez le médecin." },
      { fr: "prendre en compte", meaningDarija: "يحسب حساب شي حاجة وما ينساهاش", exampleFr: "Il faut prendre en compte le prix." },
      { fr: "s'y prendre", meaningDarija: "كيفاش يبدا يدير شي حاجة وينظمها", exampleFr: "Je sais pas comment m'y prendre." },
      { fr: "prendre la parole", meaningDarija: "يبدا يهضر قدام الناس في اجتماع", exampleFr: "Elle prend la parole en réunion." },
      { fr: "ne le prends pas mal", meaningDarija: "ما تتقلقش من كلامي وما تفهموش خايب", exampleFr: "Ne le prends pas mal, c'est une blague." },
    ],
  },
  {
    id: "mettre",
    baseFr: "mettre",
    titleDarija: "عائلة الوضع والبداية",
    noteDarija: "هاد الكلمة كتعني نحط شي حاجة، وكتعني حتى نبدا ولا نتفاهم مع الناس.",
    items: [
      { fr: "se mettre à", meaningDarija: "يبدا يدير شي حاجة من دابا", exampleFr: "Il se met à pleuvoir." },
      { fr: "mettre du temps", meaningDarija: "ياخد وقت طويل قبل ما يكمل", exampleFr: "Ça met du temps, mais ça marche." },
      { fr: "mettre en place", meaningDarija: "ينظم شي حاجة من الأول ويوجدها", exampleFr: "On met en place un nouveau système." },
      { fr: "se mettre d'accord", meaningDarija: "يتفاهمو على شي حاجة ويرضاو بيها بجوج", exampleFr: "On se met d'accord sur le prix." },
      { fr: "mettre de côté", meaningDarija: "يخلي شي حاجة على جنب، بحال يجمع الفلوس", exampleFr: "Je mets un peu d'argent de côté." },
      { fr: "mettre la table", meaningDarija: "يوجد الطبلة قبل الأكل", exampleFr: "Tu peux mettre la table, s'il te plaît ?" },
    ],
  },
  {
    id: "coup",
    baseFr: "coup",
    titleDarija: "عائلة الضربة والمعاونة",
    noteDarija: "المعنى الأصلي هو ضربة، ولكن في الهضرة اليومية كتعني المعاونة والحظ والمكالمة وحتى الربط بين الجمل.",
    items: [
      { fr: "du coup", meaningDarija: "إذن، على هاد الشي، كلمة كتربط الجمل بزاف", exampleFr: "J'étais fatigué, du coup je suis resté à la maison." },
      { fr: "un coup de main", meaningDarija: "معاونة صغيرة من عند شي واحد", exampleFr: "Tu peux me donner un coup de main ?" },
      { fr: "d'un coup", meaningDarija: "فجأة، مرة وحدة وبلا ما يتوقعها الواحد", exampleFr: "D'un coup, tout le monde s'est tu." },
      { fr: "un coup de fil", meaningDarija: "مكالمة هاتفية قصيرة", exampleFr: "Je te passe un coup de fil ce soir." },
      { fr: "tenir le coup", meaningDarija: "يصبر ويكمل رغم التعب والصعوبة", exampleFr: "C'est dur, mais je tiens le coup." },
      { fr: "un coup de chance", meaningDarija: "حظ زوين جا فجأة وما كانش متوقع", exampleFr: "C'est un coup de chance, le train est encore là." },
    ],
  },
  {
    id: "truc",
    baseFr: "truc",
    titleDarija: "عائلة الشيء والحيلة",
    noteDarija: "كلمة كتنقذك ملي ما كتعرفش سمية شي حاجة، وكتعني حتى الحيلة الصغيرة والمشكل الحقيقي.",
    items: [
      { fr: "un truc", meaningDarija: "شي حاجة ما عارفش سميتها ولا ما بغيتيش تسميها", exampleFr: "C'est quoi, ce truc sur la table ?" },
      { fr: "le truc, c'est que...", meaningDarija: "المشكل الحقيقي هو أن، الحقيقة هي", exampleFr: "Le truc, c'est que j'ai pas le temps." },
      { fr: "un truc de fou", meaningDarija: "شي حاجة عجيبة بزاف وما كتصدقش", exampleFr: "C'était un truc de fou, tout le monde criait." },
      { fr: "des trucs à faire", meaningDarija: "شي حوايج خاصهم يتدارو", exampleFr: "J'ai plein de trucs à faire aujourd'hui." },
      { fr: "un petit truc", meaningDarija: "حيلة صغيرة كتعاونك تدير شي حاجة", exampleFr: "Je connais un petit truc pour retenir les mots." },
      { fr: "c'est pas mon truc", meaningDarija: "هاد الشي ما كيعجبنيش وماشي ديالي", exampleFr: "La danse, c'est pas mon truc." },
    ],
  },
  {
    id: "genre",
    baseFr: "genre",
    titleDarija: "عائلة النوع والتقريب",
    noteDarija: "كلمة صغيرة كتزاد في الهضرة باش تقرب المعنى، وكتعني حتى النوع والطبع ديال الواحد.",
    items: [
      { fr: "genre", meaningDarija: "بحال، تقريبا، كلمة كتزيدها ونتا كتهضر", exampleFr: "Il arrive genre à huit heures." },
      { fr: "c'est pas mon genre", meaningDarija: "ماشي من طبعي ندير هاد الشي", exampleFr: "Mentir, c'est pas mon genre." },
      { fr: "dans le genre", meaningDarija: "من نفس النوع ولا قريب ليه", exampleFr: "Tu as quelque chose dans le genre, en moins cher ?" },
      { fr: "un genre de...", meaningDarija: "نوع من، شي حاجة كتشبه لشي حاجة أخرى", exampleFr: "C'est un genre de pain sucré." },
      { fr: "genre, tu vois ?", meaningDarija: "فهمتي شنو بغيت نقول ليك", exampleFr: "Genre, tu vois ce que je veux dire ?" },
      { fr: "faire genre", meaningDarija: "يدير راسو بحال إلا، وهو عارف الحقيقة", exampleFr: "Il fait genre il a pas entendu." },
    ],
  },
  {
    id: "quoi",
    baseFr: "quoi",
    titleDarija: "عائلة السؤال والتأكيد",
    noteDarija: "ماشي غير كلمة سؤال، كتزاد حتى في آخر الجملة باش تأكد الكلام وتخليه طبيعي.",
    items: [
      { fr: "quoi ?", meaningDarija: "شنو، ملي ما سمعتيش ولا ما فهمتيش", exampleFr: "Quoi ? Tu peux répéter ?" },
      { fr: "c'est quoi, ça ?", meaningDarija: "شنو هاد الشي، شنو هادي", exampleFr: "C'est quoi, ça, sur ton bureau ?" },
      { fr: "quoi de neuf ?", meaningDarija: "شنو الجديد عندك، كيف دايرة الأحوال", exampleFr: "Salut, quoi de neuf ?" },
      { fr: "quoi qu'il arrive", meaningDarija: "مهما وقع ومهما تبدلات الظروف", exampleFr: "Quoi qu'il arrive, je serai là." },
      { fr: "n'importe quoi", meaningDarija: "أي حاجة، ولا هضرة خاوية ما عندها حتى معنى", exampleFr: "Il dit n'importe quoi quand il est fatigué." },
      { fr: "..., quoi.", meaningDarija: "كلمة كتزاد في آخر الجملة باش تأكد المعنى", exampleFr: "C'est fatigant, quoi." },
    ],
  },
  {
    id: "bah",
    baseFr: "bah",
    titleDarija: "عائلة التردد والجواب الطبيعي",
    noteDarija: "صوت صغير كيبدا بيه الجواب ملي كتفكر ولا ملي الجواب واضح بزاف، وكيخلي هضرتك طبيعية.",
    items: [
      { fr: "bah oui", meaningDarija: "أيه بطبيعة الحال، أكيد", exampleFr: "Tu viens demain ? Bah oui !" },
      { fr: "bah non", meaningDarija: "لا بطبيعة الحال، واضح أنها لا", exampleFr: "Tu as fini ? Bah non, pas encore." },
      { fr: "bah alors ?", meaningDarija: "مالك، شنو وقع ليك", exampleFr: "Bah alors, pourquoi tu pleures ?" },
      { fr: "bah, je sais pas", meaningDarija: "ما عرفتش، مع شوية ديال التردد", exampleFr: "Bah, je sais pas trop, on verra." },
      { fr: "bah voilà", meaningDarija: "هاهو، صافي سالينا، هادا هو المطلوب", exampleFr: "Bah voilà, c'est exactement ça." },
      { fr: "bah écoute...", meaningDarija: "سمعني، كتبدا بيها الجواب ونتا كتفكر", exampleFr: "Bah écoute, on peut essayer demain." },
    ],
  },
  {
    id: "faut",
    baseFr: "faut",
    titleDarija: "عائلة الواجب والضرورة",
    noteDarija: "في الهضرة اليومية كنحيدو الكلمة الأولى وكنخليو غير هادي، والمعنى هو خاص ولا ضروري.",
    items: [
      { fr: "faut que je...", meaningDarija: "خاصني ندير شي حاجة، ضروري عليا", exampleFr: "Faut que je parte, il est tard." },
      { fr: "faut pas", meaningDarija: "ما خاصش، ممنوع ولا ماشي مزيان", exampleFr: "Faut pas courir dans les escaliers." },
      { fr: "faut voir", meaningDarija: "خاصنا نشوفو، ما زال ما عرفناش الجواب", exampleFr: "C'est une bonne idée ? Faut voir." },
      { fr: "comme il faut", meaningDarija: "كيف ما خاصو يكون، مزيان وباحترام", exampleFr: "Habille-toi comme il faut pour l'entretien." },
      { fr: "il s'en faut de peu", meaningDarija: "كان قريب بزاف يوقع، بقا غير شوية", exampleFr: "Il s'en faut de peu pour qu'on rate le train." },
      { fr: "faut le faire !", meaningDarija: "هاد الشي صعيب بزاف، عجيب أنه قدر يديرها", exampleFr: "Travailler toute la nuit, faut le faire !" },
    ],
  },
  {
    id: "envie",
    baseFr: "envie",
    titleDarija: "عائلة الرغبة والشهوة",
    noteDarija: "كتعبر على شنو باغي الواحد يدير ولا ياكل ولا يشوف، من الرغبة الخفيفة حتى القوية بزاف.",
    items: [
      { fr: "avoir envie de", meaningDarija: "عندو الرغبة يدير شي حاجة ولا ياخدها", exampleFr: "J'ai envie de sortir ce soir." },
      { fr: "ça me donne envie", meaningDarija: "هاد الشي كيشهيني وكيخليني بغي نجرب", exampleFr: "Ton plat me donne envie." },
      { fr: "envie de rien", meaningDarija: "ما عندو خاطر لحتى حاجة، عيان وممل", exampleFr: "Aujourd'hui, j'ai envie de rien." },
      { fr: "mourir d'envie", meaningDarija: "باغي بزاف بزاف، الرغبة قوية عليه", exampleFr: "Je meurs d'envie de te raconter ça." },
      { fr: "passer l'envie", meaningDarija: "تزول الرغبة وما تبقاش", exampleFr: "L'envie de sucré m'est passée." },
      { fr: "faire envie", meaningDarija: "يخلي الواحد يشتهي شي حاجة ملي يشوفها", exampleFr: "Ce gâteau fait vraiment envie." },
    ],
  },
  {
    id: "marre",
    baseFr: "marre",
    titleDarija: "عائلة العياء والضجر",
    noteDarija: "عبارات كتقول بيها بلي عييتي وصبرك سالا، من الخفيفة حتى القوية، رد البال مع شكون كتقولها.",
    items: [
      { fr: "j'en ai marre", meaningDarija: "عييت وصافي، ما بقيتش قادر نصبر", exampleFr: "J'en ai marre d'attendre." },
      { fr: "marre de...", meaningDarija: "عيا من شي حاجة كتتعاود بزاف", exampleFr: "Il en a marre du bruit." },
      { fr: "ras le bol", meaningDarija: "نفس المعنى ولكن أقوى شوية وأشد", exampleFr: "Ras le bol de ces retards !" },
      { fr: "ça commence à bien faire", meaningDarija: "صافي، هاد الشي زاد على حدو بزاف", exampleFr: "Trois fois en retard, ça commence à bien faire." },
      { fr: "en avoir par-dessus la tête", meaningDarija: "عيا بزاف بزاف ووصل للحد الأخير", exampleFr: "J'en ai par-dessus la tête de ce travail." },
      { fr: "j'en peux plus", meaningDarija: "ما بقيتش قادر نكمل، سالات طاقتي", exampleFr: "Je suis debout depuis l'aube, j'en peux plus." },
    ],
  },
];

// ---------------------------------------------------------------------------
// 2) Repair phrases: what to say when the conversation breaks. fr is the
// short everyday form, safeFr is the polite form for a boss or a stranger.
// ---------------------------------------------------------------------------

export const repairPhrases: RepairPhrase[] = [
  {
    id: "repeter",
    fr: "Pardon, vous pouvez répéter ?",
    safeFr: "Excusez-moi, pourriez-vous répéter, s'il vous plaît ?",
    meaningDarija: "سمح ليا، تقدر تعاود شنو قلتي",
    whenDarija: "ملي ما سمعتيش الكلام مزيان وبغيتيه يتعاود بلا ما تتوتر.",
  },
  {
    id: "plus-lentement",
    fr: "Plus lentement, s'il vous plaît.",
    safeFr: "Pourriez-vous parler plus lentement, s'il vous plaît ?",
    meaningDarija: "هضر بشوية عليا من فضلك",
    whenDarija: "ملي الواحد كيهضر بسرعة وكلماتو كيتخلطو عليك.",
  },
  {
    id: "comment-on-dit",
    fr: "Comment on dit ça, déjà ?",
    safeFr: "Comment dit-on ce mot, s'il vous plaît ?",
    meaningDarija: "كيفاش كنقولو هاد الكلمة",
    whenDarija: "ملي عارف المعنى في راسك ولكن الكلمة ما بغاتش تجيك.",
  },
  {
    id: "ca-veut-dire-quoi",
    fr: "Ça veut dire quoi, ça ?",
    safeFr: "Qu'est-ce que cela signifie, s'il vous plaît ?",
    meaningDarija: "شنو كتعني هاد الكلمة ولا هاد الجملة",
    whenDarija: "ملي سمعتي كلمة جديدة وبغيتي تفهم معناها في الحين.",
  },
  {
    id: "attendez",
    fr: "Attendez, attendez...",
    safeFr: "Un instant, s'il vous plaît, je réfléchis.",
    meaningDarija: "تسنى شوية، خليني نفكر",
    whenDarija: "ملي خاصك لحظة باش تجمع أفكارك قبل ما تجاوب.",
  },
  {
    id: "je-cherche-le-mot",
    fr: "Je cherche le mot...",
    safeFr: "Pardon, je cherche le mot juste.",
    meaningDarija: "كنقلب على الكلمة الصحيحة، صبر عليا",
    whenDarija: "ملي وقفتي في وسط الجملة والكلمة هربات ليك.",
  },
  {
    id: "reformuler",
    fr: "En gros, tu veux dire que...",
    safeFr: "Si je comprends bien, vous voulez dire que...",
    meaningDarija: "يعني بغيتي تقول بلي، واش فهمتك مزيان",
    whenDarija: "ملي بغيتي تأكد بلي فهمتي شنو قال ليك الواحد.",
  },
  {
    id: "ecrire",
    fr: "Vous pouvez l'écrire ?",
    safeFr: "Pourriez-vous l'écrire, s'il vous plaît ?",
    meaningDarija: "تقدر تكتبها ليا باش نقراها",
    whenDarija: "ملي الكلمة صعيبة في السمع، بحال سمية ولا عنوان ولا رقم.",
  },
  {
    id: "pas-suivi",
    fr: "J'ai pas suivi, là.",
    safeFr: "Pardon, je n'ai pas bien suivi.",
    meaningDarija: "ما تبعتش معاك، ضعت في وسط الكلام",
    whenDarija: "ملي الشرح طال عليك وما بقيتيش عارف فين وصلتو.",
  },
  {
    id: "on-reprend",
    fr: "On reprend depuis le début ?",
    safeFr: "Pouvons-nous reprendre depuis le début, s'il vous plaît ?",
    meaningDarija: "نعاودو من الأول باش نفهم مزيان",
    whenDarija: "ملي تخلط عليك كلشي وبغيتي تبداو من جديد بهدوء.",
  },
  {
    id: "un-exemple",
    fr: "Un exemple ?",
    safeFr: "Auriez-vous un exemple, s'il vous plaît ?",
    meaningDarija: "عطيني مثال باش توضح ليا الفكرة",
    whenDarija: "ملي الشرح بقا غامض والمثال غادي يوضح كلشي.",
  },
  {
    id: "je-veux-dire",
    fr: "Ce que je veux dire, c'est...",
    safeFr: "Ce que je veux dire, c'est que...",
    meaningDarija: "اللي بغيت نقول هو، اسمع الفكرة ديالي",
    whenDarija: "ملي حسّيتي بلي كلامك تفهم غلط وبغيتي توضحو.",
  },
  {
    id: "mot-inconnu",
    fr: "Ce mot-là, je le connais pas.",
    safeFr: "Je ne connais pas ce mot, pouvez-vous l'expliquer ?",
    meaningDarija: "هاد الكلمة ما كنعرفهاش، شرحها ليا",
    whenDarija: "ملي وقفاتك كلمة وحدة وبغيتي شرحها بلا حشمة.",
  },
  {
    id: "laissez-moi-finir",
    fr: "Laisse-moi finir.",
    safeFr: "Laissez-moi terminer, s'il vous plaît.",
    meaningDarija: "خليني نكمل كلامي حتى للآخر",
    whenDarija: "ملي الواحد كيقطع عليك الهضرة ونتا ما ساليتيش فكرتك.",
  },
  {
    id: "pas-daccord",
    fr: "Moi, je suis pas trop d'accord.",
    safeFr: "Je ne suis pas tout à fait d'accord, mais je comprends votre point de vue.",
    meaningDarija: "أنا ما متفقش معاك بزاف، ولكن كنفهم رأيك",
    whenDarija: "ملي بغيتي تختلف مع الواحد بلا ما تولي خصومة.",
  },
  {
    id: "plus-tard",
    fr: "On en reparle plus tard ?",
    safeFr: "Pouvons-nous en reparler plus tard, s'il vous plaît ?",
    meaningDarija: "نهضرو على هاد الموضوع من بعد، ماشي دابا",
    whenDarija: "ملي الموضوع حساس ولا الوقت ما مناسبش للهضرة فيه.",
  },
];

// ---------------------------------------------------------------------------
// 3) Fluency topics: talk for one minute without stopping. Starters carry
// the structure, keywords feed the ideas. Opinion and debate topics are in
// here on purpose, for the stronger level.
// ---------------------------------------------------------------------------

export const fluencyTopics: FluencyTopic[] = [
  {
    id: "journee-ideale",
    titleDarija: "نهاري المثالي",
    promptFr: "Raconte ta journée idéale, du matin au soir.",
    startersFr: [
      "D'abord, je me lève...",
      "Ensuite, j'aime bien...",
      "L'après-midi, je...",
      "Le soir, avant de dormir...",
    ],
    keywordsFr: ["se lever", "tranquille", "marcher", "manger", "amis", "dormir"],
  },
  {
    id: "travail-de-nuit",
    titleDarija: "الخدمة في الليل، مع ولا ضد",
    promptFr: "Travailler la nuit : pour ou contre ? Donne ton avis et tes raisons.",
    startersFr: [
      "À mon avis...",
      "D'un côté, c'est bien parce que...",
      "De l'autre côté, le problème, c'est...",
      "En conclusion, je pense que...",
    ],
    keywordsFr: ["fatigue", "salaire", "santé", "silence", "famille", "rythme"],
  },
  {
    id: "ville-ou-campagne",
    titleDarija: "العيش في المدينة ولا في البادية",
    promptFr: "Vivre en ville ou à la campagne, tu préfères quoi ? Pourquoi ?",
    startersFr: [
      "Je préfère... parce que...",
      "En ville, on peut...",
      "À la campagne, par contre...",
      "Pour moi, le plus important, c'est...",
    ],
    keywordsFr: ["bruit", "nature", "travail", "transports", "calme", "loyer"],
  },
  {
    id: "telephone",
    titleDarija: "الهاتف، كيعاون ولا كيضر",
    promptFr: "Le téléphone portable aide-t-il vraiment les gens, ou crée-t-il des problèmes ?",
    startersFr: [
      "Aujourd'hui, tout le monde...",
      "Le côté positif, c'est...",
      "Mais le problème, c'est que...",
      "Personnellement, j'essaie de...",
    ],
    keywordsFr: ["écran", "messages", "temps", "famille", "attention", "habitude"],
  },
  {
    id: "apprendre-adulte",
    titleDarija: "تعلم لغة ونتا كبير",
    promptFr: "Est-ce difficile d'apprendre une langue quand on est adulte ? Raconte ton expérience.",
    startersFr: [
      "Au début, c'était...",
      "Le plus difficile pour moi, c'est...",
      "Ce qui m'aide, c'est...",
      "Petit à petit, je...",
    ],
    keywordsFr: ["patience", "pratique", "erreurs", "confiance", "chaque jour", "progrès"],
  },
  {
    id: "argent-bonheur",
    titleDarija: "الفلوس والسعادة",
    promptFr: "L'argent fait-il le bonheur ? Donne ton avis avec des exemples.",
    startersFr: [
      "Je pense que...",
      "Bien sûr, avec l'argent, on peut...",
      "Mais l'argent ne peut pas...",
      "Pour moi, le bonheur, c'est surtout...",
    ],
    keywordsFr: ["besoins", "liberté", "santé", "amis", "stress", "simple"],
  },
  {
    id: "reseaux-sociaux",
    titleDarija: "الشبكات الاجتماعية كتقرب الناس",
    promptFr: "Les réseaux sociaux rapprochent-ils les gens ou les éloignent-ils ?",
    startersFr: [
      "D'un côté...",
      "Par exemple, grâce à eux...",
      "De l'autre côté...",
      "En résumé, je dirais que...",
    ],
    keywordsFr: ["partager", "loin", "photos", "comparer", "vrai", "rencontrer"],
  },
  {
    id: "travail-distance",
    titleDarija: "الخدمة من الدار",
    promptFr: "Travailler à la maison : bonne ou mauvaise idée ?",
    startersFr: [
      "À mon avis...",
      "L'avantage principal, c'est...",
      "L'inconvénient, par contre...",
      "Si je pouvais choisir, je...",
    ],
    keywordsFr: ["trajet", "concentré", "collègues", "horaires", "seul", "confort"],
  },
  {
    id: "manger-maison",
    titleDarija: "الأكل في الدار ولا برا",
    promptFr: "Manger à la maison ou au restaurant : qu'est-ce que tu préfères, et pourquoi ?",
    startersFr: [
      "En général, je préfère...",
      "À la maison, on peut...",
      "Au restaurant, c'est bien pour...",
      "Le dimanche, par exemple...",
    ],
    keywordsFr: ["cuisiner", "prix", "goût", "partager", "rapide", "santé"],
  },
  {
    id: "transports-gratuits",
    titleDarija: "المواصلات بلا خلاص",
    promptFr: "Les transports en commun devraient-ils être gratuits pour tout le monde ?",
    startersFr: [
      "C'est une question difficile...",
      "Si c'était gratuit...",
      "Mais quelqu'un doit payer pour...",
      "Finalement, je suis plutôt pour / contre parce que...",
    ],
    keywordsFr: ["pollution", "pauvres", "ville", "qualité", "impôts", "voiture"],
  },
  {
    id: "dire-verite",
    titleDarija: "واش خاصنا نقولو الحقيقة ديما",
    promptFr: "Faut-il toujours dire la vérité, même quand elle fait mal ?",
    startersFr: [
      "En principe, je pense que...",
      "Parfois, pourtant...",
      "Imaginons par exemple que...",
      "Donc, pour moi, la vérité...",
    ],
    keywordsFr: ["confiance", "blesser", "respect", "mensonge", "protéger", "honnête"],
  },
  {
    id: "projet-avenir",
    titleDarija: "مشروعي للمستقبل",
    promptFr: "Raconte un projet que tu veux réaliser dans les prochaines années.",
    startersFr: [
      "Dans quelques années, j'aimerais...",
      "Pour y arriver, je dois d'abord...",
      "Le plus grand obstacle, ce sera...",
      "Je suis motivé parce que...",
    ],
    keywordsFr: ["objectif", "apprendre", "économiser", "patience", "fierté", "étape"],
  },
];

// ---------------------------------------------------------------------------
// 4) Micro-readings: the short real texts of daily life. Read the French,
// answer in Darija, understand why.
// ---------------------------------------------------------------------------

export const microReadings: MicroReading[] = [
  {
    id: "message-retard",
    kindDarija: "رسالة من صديق",
    titleDarija: "صديقك تأخر عليك",
    textFr: "Salut ! Je suis en retard, le bus est bloqué. J'arrive dans vingt minutes. Attends-moi devant le café, s'il te plaît.",
    questionDarija: "شنو غادي يدير الصديق ديالك",
    optionsDarija: [
      "ما غاديش يجي نهائيا",
      "غادي يوصل متأخر شوية وباغيك تتسناه",
      "وصل قبل الوقت وكيتسناك هو",
    ],
    answerIndex: 1,
    explainDarija: "قال بلي هو متأخر حيت الحافلة محبوسة، وطلب منك تتسناه قدام المقهى.",
  },
  {
    id: "rue-fermee",
    kindDarija: "علامة في الشارع",
    titleDarija: "الشارع مسدود",
    textFr: "Travaux en cours. Rue fermée aux voitures. Piétons, suivez les flèches jaunes.",
    questionDarija: "شكون يقدر يدوز من هاد الشارع",
    optionsDarija: [
      "غير الناس اللي غاديين على رجليهم",
      "غير السيارات الكبيرة",
      "كلشي يقدر يدوز عادي",
    ],
    answerIndex: 0,
    explainDarija: "الشارع مسدود على السيارات حيت كاينة الأشغال، والناس على رجليهم خاصهم يتبعو الأسهم الصفراء.",
  },
  {
    id: "menu-du-jour",
    kindDarija: "قائمة طعام",
    titleDarija: "أكل النهار في المطعم",
    textFr: "Menu du jour : soupe de légumes, poulet rôti avec riz, salade de fruits. Boisson comprise. Douze euros.",
    questionDarija: "شنو داخل في الثمن مع الأكل",
    optionsDarija: [
      "غير الخبز بوحدو",
      "حتى حاجة زايدة ما داخلة",
      "المشروب داخل في الثمن",
    ],
    answerIndex: 2,
    explainDarija: "القائمة فيها الحساء والدجاج مع الروز وسلطة الفواكه، والمشروب محسوب في الثمن.",
  },
  {
    id: "annonce-logement",
    kindDarija: "إعلان سكن",
    titleDarija: "دار صغيرة للكراء",
    textFr: "À louer : petit appartement lumineux, deux pièces, cuisine équipée, près du marché. Libre le premier juin. Animaux non acceptés.",
    questionDarija: "شنو الممنوع في هاد الدار",
    optionsDarija: [
      "الطبخ في المطبخ",
      "تربية الحيوانات في الدار",
      "السكن بوحدك بلا عائلة",
    ],
    answerIndex: 1,
    explainDarija: "الإعلان كيقول بلي الحيوانات ما مقبولاش، والدار قريبة من السوق وخاوية من أول شهر يونيو.",
  },
  {
    id: "cabinet-medecin",
    kindDarija: "تنبيه على باب",
    titleDarija: "عيادة الطبيب مسدودة",
    textFr: "Le cabinet est fermé le mercredi après-midi. En cas d'urgence, appelez le numéro affiché sur la porte.",
    questionDarija: "إمتى كتكون العيادة مسدودة",
    optionsDarija: [
      "بعد ظهر يوم الأربعاء",
      "كل صباح بكري",
      "طول أيام الأسبوع",
    ],
    answerIndex: 0,
    explainDarija: "العيادة مسدودة غير بعد ظهر يوم الأربعاء، وفي حالة مستعجلة خاصك تعيط للرقم المكتوب على الباب.",
  },
  {
    id: "soldes-magasin",
    kindDarija: "علامة في متجر",
    titleDarija: "تخفيضات على الأحذية",
    textFr: "Soldes : moins trente pour cent sur les chaussures, jusqu'à samedi seulement. Ni échange ni remboursement.",
    questionDarija: "شنو ما تقدرش تدير من بعد ما تشري",
    optionsDarija: [
      "تلبس الحذاء في الشارع",
      "تشري حذاء آخر من نفس المتجر",
      "تبدل السلعة ولا ترجعها وتاخد فلوسك",
    ],
    answerIndex: 2,
    explainDarija: "التخفيض حتى ليوم السبت، ولكن التبديل وترجيع الفلوس ممنوعين في هاد الفترة.",
  },
  {
    id: "message-travail",
    kindDarija: "رسالة من الخدمة",
    titleDarija: "الاجتماع تبدل وقتو",
    textFr: "Bonjour, la réunion de demain est déplacée à quinze heures. Apportez votre carnet et vos questions. Merci.",
    questionDarija: "شنو اللي تبدل في الاجتماع",
    optionsDarija: [
      "البلاصة فين غادي يكون",
      "الوقت ديالو تبدل لما بعد الظهر",
      "الاجتماع تلغى نهائيا",
    ],
    answerIndex: 1,
    explainDarija: "الاجتماع ديال غدا ما تلغاش، غير الوقت ديالو تبدل، وخاصك تجيب دفترك وأسئلتك.",
  },
  {
    id: "cours-gratuits",
    kindDarija: "إعلان دورة",
    titleDarija: "دروس بلا خلاص للمبتدئين",
    textFr: "Cours de français gratuits pour débutants, tous les mardis et jeudis soir, à la maison de quartier. Inscription à l'accueil.",
    questionDarija: "شكون يقدر يستافد من هاد الدروس",
    optionsDarija: [
      "الناس اللي يالله بداو يتعلمو اللغة",
      "غير الأساتذة ديال اللغة",
      "غير الأطفال الصغار",
    ],
    answerIndex: 0,
    explainDarija: "الدروس بلا خلاص ومخصصة للمبتدئين، في الليل جوج مرات في الأسبوع، والتسجيل عند الاستقبال.",
  },
  {
    id: "ascenseur-panne",
    kindDarija: "تنبيه في عمارة",
    titleDarija: "المصعد خاسر",
    textFr: "Ascenseur en panne. Merci d'utiliser l'escalier. Réparation prévue vendredi matin.",
    questionDarija: "شنو خاص الناس يديرو دابا",
    optionsDarija: [
      "يتسناو قدام المصعد حتى يتصلح",
      "يطلعو وينزلو في الدرج",
      "يدخلو للمصعد بشوية",
    ],
    answerIndex: 1,
    explainDarija: "المصعد خاسر والتصليح مبرمج صباح يوم الجمعة، ودابا خاص الناس يستعملو الدرج.",
  },
  {
    id: "prix-boissons",
    kindDarija: "قائمة أسعار",
    titleDarija: "أثمنة المشروبات في المقهى",
    textFr: "Café : deux euros. Thé à la menthe : trois euros. Jus d'orange frais : quatre euros. Eau minérale : un euro.",
    questionDarija: "شنو هو أرخص مشروب في القائمة",
    optionsDarija: [
      "عصير الليمون الطازج",
      "الشاي بالنعناع",
      "الماء المعدني",
    ],
    answerIndex: 2,
    explainDarija: "الماء المعدني هو الأرخص، وعصير الليمون هو الأغلى بين هاد المشروبات.",
  },
  {
    id: "message-proprietaire",
    kindDarija: "رسالة من مول الدار",
    titleDarija: "تصليح تسرب الماء",
    textFr: "Bonjour, je passerai jeudi à dix heures pour réparer la fuite d'eau. Merci de rester à la maison ou de laisser la clé au voisin.",
    questionDarija: "علاش غادي يجي مول الدار",
    optionsDarija: [
      "باش يصلح تسرب الماء",
      "باش ياخد ثمن الكراء",
      "باش يشوف الدار ويبيعها",
    ],
    answerIndex: 0,
    explainDarija: "غادي يجي نهار الخميس في الصباح يصلح الماء اللي كيتسرب، وباغيك تبقى في الدار ولا تخلي المفتاح عند الجار.",
  },
  {
    id: "regles-parc",
    kindDarija: "علامة في حديقة",
    titleDarija: "قوانين الحديقة",
    textFr: "Parc ouvert de huit heures à vingt heures. Chiens tenus en laisse. Merci de ne pas marcher sur la pelouse.",
    questionDarija: "شنو الممنوع تدير في الحديقة",
    optionsDarija: [
      "تجلس على الكراسي",
      "تمشي فوق العشب الأخضر",
      "تدخل مع ولادك الصغار",
    ],
    answerIndex: 1,
    explainDarija: "الحديقة محلولة من الصباح حتى الليل، والكلاب خاصهم يبقاو مربوطين، والمشي فوق العشب ممنوع.",
  },
  {
    id: "annonce-emploi",
    kindDarija: "إعلان عمل",
    titleDarija: "مطعم كيقلب على خدام",
    textFr: "Restaurant cherche serveur ou serveuse, expérience souhaitée, travail le soir et le week-end. Déposez votre candidature sur place.",
    questionDarija: "إمتى غادي تكون الخدمة في هاد المطعم",
    optionsDarija: [
      "غير في الصباح بكري",
      "غير في وسط الأسبوع",
      "في الليل وفي آخر الأسبوع",
    ],
    answerIndex: 2,
    explainDarija: "المطعم كيقلب على واحد يقدم الأكل للزبناء، والخدمة في الليل وآخر الأسبوع، والطلب كيتحط في نفس البلاصة.",
  },
  {
    id: "greve-trains",
    kindDarija: "تنبيه في محطة",
    titleDarija: "إضراب والقطارات قلال",
    textFr: "En raison de la grève, un train sur deux circule aujourd'hui. Prévoyez plus de temps pour votre trajet.",
    questionDarija: "شنو خاصك تدير اليوم قبل ما تسافر",
    optionsDarija: [
      "تخرج بكري حيت القطارات قلال",
      "تبقى في الدار وما تخرجش",
      "تشري تذكرة جديدة غالية",
    ],
    answerIndex: 0,
    explainDarija: "بسبب الإضراب غير نص القطارات خدامين اليوم، فخاصك تحسب وقت زايد لطريقك.",
  },
];

// ---------------------------------------------------------------------------
// 5) Minimal pairs: two words that differ by one sound. Hear the difference,
// say the difference, stop mixing them up.
// ---------------------------------------------------------------------------

export const minimalPairs: MinimalPair[] = [
  {
    id: "tu-tout",
    aFr: "tu",
    bFr: "tout",
    aMeaningDarija: "نتا ولا نتي، كنخاطب بيها الواحد",
    bMeaningDarija: "كلشي، جميع الحوايج",
    noteDarija: "في الأولى ضم شفايفك وخرج الصوت من قدام فمك، وفي الثانية الصوت غليظ وجاي من اللور.",
  },
  {
    id: "rue-roue",
    aFr: "rue",
    bFr: "roue",
    aMeaningDarija: "زنقة ولا شارع في المدينة",
    bMeaningDarija: "عجلة ديال سيارة ولا دراجة",
    noteDarija: "الأولى صوتها رقيق وشفايفك مضمومين، والثانية صوتها غليظ ومدور بزاف.",
  },
  {
    id: "dessus-dessous",
    aFr: "dessus",
    bFr: "dessous",
    aMeaningDarija: "الفوق، على سطح شي حاجة",
    bMeaningDarija: "التحت، تحت شي حاجة",
    noteDarija: "الفرق غير في الصوت الأخير، وحدة رقيقة ووحدة غليظة، والمعنى كيتقلب كامل.",
  },
  {
    id: "poisson-poison",
    aFr: "poisson",
    bFr: "poison",
    aMeaningDarija: "حوت كناكلوه",
    bMeaningDarija: "سم خطير يقدر يقتل",
    noteDarija: "في الأولى الصوت في الوسط حاد وقوي، وفي الثانية الصوت ناعم وكيهتز في الحلق.",
  },
  {
    id: "vent-vin",
    aFr: "vent",
    bFr: "vin",
    aMeaningDarija: "ريح كيهب في الخارج",
    bMeaningDarija: "مشروب كحولي مصنوع من العنب",
    noteDarija: "بجوج الصوت كيخرج من النيف، ولكن الأولى فمك محلول والثانية شفايفك مبتاسمين شوية.",
  },
  {
    id: "bon-banc",
    aFr: "bon",
    bFr: "banc",
    aMeaningDarija: "مزيان، زوين في الطعم ولا في الطبع",
    bMeaningDarija: "كرسي طويل كيجلسو عليه الناس",
    noteDarija: "الأولى صوتها مدور وشفايفك مضمومين، والثانية فمك محلول والصوت خارج من النيف.",
  },
  {
    id: "chat-ca",
    aFr: "chat",
    bFr: "ça",
    aMeaningDarija: "قط، حيوان صغير كيعيش مع الناس",
    bMeaningDarija: "هادا، هاد الشي اللي كنهضرو عليه",
    noteDarija: "الأولى كتبدا بصوت ناعم بحال الشين، والثانية كتبدا بصوت حاد بحال السين.",
  },
  {
    id: "jeune-jaune",
    aFr: "jeune",
    bFr: "jaune",
    aMeaningDarija: "شاب، صغير في العمر",
    bMeaningDarija: "أصفر، لون الشمس والليمون",
    noteDarija: "الأولى شفايفك مدورين والصوت رقيق، والثانية الصوت محلول وغليظ.",
  },
  {
    id: "fille-fil",
    aFr: "fille",
    bFr: "fil",
    aMeaningDarija: "بنت، ولا بنت الواحد",
    bMeaningDarija: "خيط رقيق كنخيطو بيه",
    noteDarija: "في الأولى كاين صوت زايد كينزلق في الآخر بحال الياء، وفي الثانية الكلمة قصيرة وكتسالي ناشفة.",
  },
  {
    id: "gagner-panier",
    aFr: "gagner",
    bFr: "panier",
    aMeaningDarija: "يربح، يكسب في لعبة ولا في الخدمة",
    bMeaningDarija: "سلة كنحطو فيها الخبز ولا السلعة",
    noteDarija: "في الأولى الصوت في الوسط كيخرج من النيف ملصق، وفي الثانية الصوت مفصول وواضح.",
  },
  {
    id: "lu-lui",
    aFr: "lu",
    bFr: "lui",
    aMeaningDarija: "قرا، سالا قراءة شي حاجة",
    bMeaningDarija: "هو، ولا ليه هو",
    noteDarija: "الثانية فيها صوت زايد كينزلق قبل الصوت الأخير، فهي أطول شوية من الأولى.",
  },
  {
    id: "peur-pere",
    aFr: "peur",
    bFr: "père",
    aMeaningDarija: "خوف، إحساس بالخطر",
    bMeaningDarija: "أب، الوالد ديال الواحد",
    noteDarija: "الأولى شفايفك مدورين والصوت خارج من الحلق، والثانية فمك محلول والصوت صافي.",
  },
];

// ---------------------------------------------------------------------------
// 6) Can-do milestones: honest targets. Each one is a thing you can prove
// you can do, counted by repetitions until it feels easy.
// ---------------------------------------------------------------------------

export const canDoMilestones: CanDoMilestone[] = [
  {
    id: "respect-inconnu",
    titleDarija: "نهضر باحترام مع واحد ما كنعرفوش",
    descDarija: "نطلب ونعتذر ونشكر بصيغة محترمة مع الغرباء والمسؤولين، بلا ما نستعمل كلام الصحاب.",
    skill: "register",
    target: 20,
  },
  {
    id: "changer-registre",
    titleDarija: "نبدل طريقتي على حساب الواحد",
    descDarija: "نهضر بحرية مع الصحاب، وباحترام مع المسؤول، ونعرف الفرق بيناتهم بلا ما نغلط.",
    skill: "register",
    target: 10,
  },
  {
    id: "comprendre-contractions",
    titleDarija: "نفهم الهضرة المختصرة",
    descDarija: "نسمع الجمل مختصرة كيف ما كتقال في الشارع ونفهمها في الحين بلا ما نطلب تعاود.",
    skill: "contractions",
    target: 30,
  },
  {
    id: "parler-contractions",
    titleDarija: "نهضر بالاختصار الطبيعي",
    descDarija: "نختصر كلامي كيف ما كيديرو الناس في الهضرة اليومية، بلا ما تبان هضرتي ثقيلة.",
    skill: "contractions",
    target: 30,
  },
  {
    id: "familles-expressions",
    titleDarija: "نستعمل عبارات العائلات",
    descDarija: "نستعمل العبارات الجاهزة ديال العائلات اللي تعلمتها في جمل حقيقية من حياتي.",
    skill: "vocab",
    target: 60,
  },
  {
    id: "mots-liaison",
    titleDarija: "نعرف كلمات الربط والحشو",
    descDarija: "نفهم ونستعمل الكلمات الصغيرة اللي كتربط الهضرة وكتخليها طبيعية وماشي مقطعة.",
    skill: "vocab",
    target: 20,
  },
  {
    id: "repondre-vite",
    titleDarija: "نجاوب بسرعة بلا ترجمة في راسي",
    descDarija: "نسمع السؤال ونجاوب مباشرة، بلا ما نترجم كل كلمة في راسي قبل ما نهضر.",
    skill: "speed",
    target: 15,
  },
  {
    id: "comprendre-vite",
    titleDarija: "نفهم واحد كيهضر بسرعة عادية",
    descDarija: "نتبع محادثة عادية بين جوج ناس ونفهم الفكرة العامة بلا ما نوقفهم كل مرة.",
    skill: "speed",
    target: 10,
  },
  {
    id: "reparer-conversation",
    titleDarija: "نصلح الهضرة ملي ما نفهمش",
    descDarija: "نطلب التعاود والشرح والمثال بهدوء، بلا حشمة وبلا ما نسكت ونخلي المحادثة تموت.",
    skill: "interaction",
    target: 16,
  },
  {
    id: "continuer-malgre-manque",
    titleDarija: "نكمل المحادثة رغم نقص الكلمات",
    descDarija: "إلا نقصاتني كلمة نشرحها بكلمات أخرى ونكمل، بلا ما نبدل اللغة ولا نهرب من الهضرة.",
    skill: "interaction",
    target: 10,
  },
  {
    id: "minute-complete",
    titleDarija: "نهضر دقيقة كاملة على موضوع",
    descDarija: "نهضر على موضوع واحد دقيقة كاملة بلا وقوف طويل، ببداية ووسط ونهاية واضحة.",
    skill: "fluency",
    target: 12,
  },
  {
    id: "avis-argumente",
    titleDarija: "نعطي رأيي ونعللو",
    descDarija: "نقول رأيي في موضوع فيه نقاش، نعطي سبب ومثال، ونسمع الرأي الآخر بلا توتر.",
    skill: "fluency",
    target: 8,
  },
];
