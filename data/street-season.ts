// Long street-stories season: one neighbourhood, twelve episodes, the same
// people growing up together. Adam is the protagonist; the UI personalises
// his name. French lines stay French. Every Darija field is pure Darija in
// Arabic script (no Latin letters, no borrowed words): register notes explain
// when a phrase is for a friend and when it must never be said to a boss.

export type StreetSpeaker =
  | "Adam"
  | "Lina"
  | "Karim"
  | "Sophie"
  | "Yassine"
  | "Nadia"
  | "Mme Leroy";

export type StreetSeasonLevel = "A1" | "A2" | "B1";
export type StreetSeasonRegister = "safe" | "street" | "formal" | "understand";

export interface StreetSeasonLine {
  speaker: StreetSpeaker;
  fr: string;
  noteDarija?: string;
}

export interface StreetSeasonChoiceOption {
  fr: string;
  resultDarija: string;
  flag: string;
}

export interface StreetSeasonChoice {
  promptDarija: string;
  options: StreetSeasonChoiceOption[];
}

export interface StreetSeasonScene {
  id: string;
  placeDarija: string;
  lines: StreetSeasonLine[];
  choice?: StreetSeasonChoice;
}

export interface StreetSeasonKeyPhrase {
  fr: string;
  meaningDarija: string;
  register: StreetSeasonRegister;
}

export interface StreetSeasonChallenge {
  promptDarija: string;
  model: string[];
}

export interface StreetSeasonEpisode {
  id: string;
  number: number;
  titleFr: string;
  titleDarija: string;
  summaryDarija: string;
  level: StreetSeasonLevel;
  scenes: StreetSeasonScene[];
  keyPhrases: StreetSeasonKeyPhrase[];
  challenge: StreetSeasonChallenge;
  callbackDarija?: string;
}

// Compact authoring rows, expanded into the exported shapes above.
type RawLine = [StreetSpeaker, string, string?];
type RawScene = [string, RawLine[], StreetSeasonChoice?];
type RawKeyPhrase = [string, string, StreetSeasonRegister];

function ep(
  number: number,
  titleFr: string,
  titleDarija: string,
  summaryDarija: string,
  level: StreetSeasonLevel,
  scenes: RawScene[],
  keyPhrases: RawKeyPhrase[],
  challenge: StreetSeasonChallenge,
  callbackDarija?: string,
): StreetSeasonEpisode {
  const id = `street-season-${number}`;
  return {
    id,
    number,
    titleFr,
    titleDarija,
    summaryDarija,
    level,
    scenes: scenes.map((scene, i) => ({
      id: `${id}-scene-${i + 1}`,
      placeDarija: scene[0],
      lines: scene[1].map((line) =>
        line[2]
          ? { speaker: line[0], fr: line[1], noteDarija: line[2] }
          : { speaker: line[0], fr: line[1] },
      ),
      ...(scene[2] ? { choice: scene[2] } : {}),
    })),
    keyPhrases: keyPhrases.map(([fr, meaningDarija, register]) => ({
      fr,
      meaningDarija,
      register,
    })),
    challenge,
    ...(callbackDarija ? { callbackDarija } : {}),
  };
}

export const streetSeason: StreetSeasonEpisode[] = [
  ep(
    1,
    "Premier jour dans le quartier",
    "النهار الأول في الحومة",
    "آدم كيوصل لحومة جديدة بشنطة وحدة وفرنسية قليلة. كيتعرف على كريم في القهوة، وعلى السيدة لوروا مولات الدار، وعلى صوفي في المخبزة. في آخر النهار كيلقى بلاصتو شوية، ولكن المفتاح كيضيع منو.",
    "A1",
    [
      ["قدام باب العمارة في الصباح", [
        ["Adam", "Bonjour madame, je suis Adam, le nouveau locataire."],
        ["Mme Leroy", "Ah, c'est vous ! Entrez, entrez, vous avez fait bon voyage ?"],
        ["Adam", "Oui, merci. Par contre, je parle français doucement, désolé."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Votre chambre est au troisième étage, sans ascenseur, courage !"],
        ["Adam", "Troisième étage... ça va, je suis jeune, je peux monter."],
      ]],
      ["قدام باب الغرفة", [
        ["Mme Leroy", "Voilà la clé. Attention, la porte coince un peu, il faut pousser fort."],
        ["Adam", "D'accord, je pousse fort. Et la cuisine, elle est où ?"],
      ]],
      ["في المطبخ المشترك", [
        ["Mme Leroy", "La cuisine est ici, partagée avec les voisins. On laisse propre, hein."],
        ["Adam", "Bien sûr, je laisse toujours propre, promis."],
      ]],
      ["في الزنقة قدام العمارة", [
        ["Adam", "Excusez-moi, je cherche un café, un endroit simple, pas cher."],
        ["Karim", "Salut ! T'es nouveau dans le quartier, toi, non ?"],
        ["Adam", "Oui, je suis arrivé ce matin. Je m'appelle Adam."],
      ], {
        promptDarija: "كريم كيهضر معاك بحال صاحب. شنو غادي تجاوبو؟",
        options: [
          { fr: "Enchanté, moi c'est Adam. Tu connais un bon café ?", resultDarija: "كريم كيضحك وكيحس بيك قريب منو، وغادي يعاونك بزاف من بعد.", flag: "karim-ami" },
          { fr: "Bonjour monsieur, je vous remercie de votre aide.", resultDarija: "كريم كيستغرب من الكلام الرسمي بزاف مع شاب في الزنقة، ولكن كيجاوبك بلطف.", flag: "karim-formel" },
        ],
      }],
      ["في القهوة ديال الحومة", [
        ["Karim", "Moi c'est Karim, j'habite juste en face. Assieds-toi, je t'offre un café."],
        ["Adam", "Merci, c'est gentil. Tu habites ici depuis longtemps ?"],
      ]],
      ["في القهوة ديال الحومة", [
        ["Karim", "Depuis toujours, mon pote. Et toi, tu viens d'où ?"],
        ["Adam", "Je viens du Maroc. Je cherche du travail ici, et j'apprends le français."],
        ["Karim", "T'inquiète, ici tout le monde se connaît, tu vas vite apprendre.", "هاد الكلمة كتقال بين الصحاب باش تطمئن واحد. ما تقولهاش لمديرك في الخدمة، قول ليه بلي ما كاين حتى مشكل بكلام هادئ ومحترم."],
      ]],
      ["في القهوة ديال الحومة", [
        ["Adam", "Le français de la rue, c'est différent de l'école, non ?"],
        ["Karim", "Carrément ! À l'école on dit tout bien, ici on parle vite, on raccourcit."],
      ]],
      ["في المخبزة", [
        ["Sophie", "Bonjour ! Qu'est-ce que je vous sers ?"],
        ["Adam", "Bonjour, je voudrais une baguette, s'il vous plaît."],
        ["Sophie", "Une baguette bien cuite ou pas trop cuite ?"],
      ]],
      ["في المخبزة", [
        ["Adam", "Bien cuite, merci. Ça fait combien ?"],
        ["Sophie", "Un euro vingt. Vous êtes nouveau, vous ? Je vous ai jamais vu."],
      ]],
      ["قدام المخبزة", [
        ["Karim", "Elle, c'est Sophie, elle connaît tout le quartier."],
        ["Sophie", "Et lui, c'est Karim, il parle à tout le monde, c'est son travail !"],
        ["Adam", "Enchanté Sophie, moi c'est Adam, j'habite au troisième, en face."],
      ]],
      ["في السوق الصغير", [
        ["Adam", "Je dois acheter du lait, des œufs, et... comment on dit, pour le thé ?"],
        ["Karim", "De la menthe ! Ici on dit la menthe. Allez, on prend tout ça."],
      ], {
        promptDarija: "الثمن بان ليك غالي شوية. شنو غادي تقول للبائع؟",
        options: [
          { fr: "C'est un peu cher, vous pouvez faire un petit prix ?", resultDarija: "البائع كينقص ليك شوية وكيبتسم، حيت طلبتي بلطف.", flag: "prix-doux" },
          { fr: "C'est trop cher, je pars.", resultDarija: "البائع كيتقلق وكتخرج بلا ما تشري، وكريم كيقول ليك خاصك تهدن في الكلام.", flag: "prix-dur" },
        ],
      }],
      ["في الزنقة ونتوما راجعين", [
        ["Karim", "Tu vois, dans ce quartier, si tu dis bonjour, les gens t'aident."],
        ["Adam", "Chez nous aussi, le bonjour, c'est important. Ça me rassure."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Alors Adam, vous avez trouvé vos repères ?"],
        ["Adam", "Oui madame, Karim m'a montré le café et la boulangerie."],
        ["Mme Leroy", "Karim est un bon garçon. Mais il parle trop, méfiez-vous !"],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Bon, la chambre est petite, mais c'est chez moi maintenant."],
        ["Karim", "Petite mais propre. Demain, je te montre où chercher du travail."],
      ]],
      ["في الغرفة ديال آدم في الليل", [
        ["Adam", "Attends... ma clé, elle est où ? Je la trouve plus !"],
        ["Karim", "Quoi ? T'as perdu la clé le premier jour ? T'es sérieux, là ?", "هاد السؤال كيتقال بين الصحاب ملي كيستغربو. ما تقولوش لمدير ولا لشي واحد كبير عليك، حيت غادي يبان بحال قلة الاحترام."],
      ]],
      ["في الزنقة في الليل", [
        ["Adam", "Je l'avais au café, je crois. Ou à la boulangerie..."],
        ["Karim", "On y retourne, vite, avant que Sophie ferme."],
      ]],
      ["في المخبزة قبل ما تسد", [
        ["Sophie", "Vous cherchez quelque chose ? Vous avez l'air paniqué."],
        ["Adam", "J'ai perdu ma clé, Sophie. Vous l'avez vue ?"],
        ["Sophie", "Une clé avec un petit porte-clés rouge ? Elle est là, sous la caisse !"],
      ], {
        promptDarija: "صوفي لقات ليك المفتاح. كيفاش غادي تشكرها؟",
        options: [
          { fr: "Merci mille fois, tu me sauves la vie !", resultDarija: "صوفي كتضحك وكتقول ليك مرحبا بيك في الحومة، وولات صاحبتك من دابا.", flag: "sophie-merci" },
          { fr: "Merci.", resultDarija: "صوفي كتجاوبك بلطف ولكن كتحس بلي باقي بعيد عليها شوية.", flag: "sophie-froid" },
        ],
      }],
      ["قدام باب العمارة في الليل", [
        ["Karim", "Premier jour et déjà une aventure. Bienvenue dans le quartier, mon pote."],
        ["Adam", "Merci Karim. Demain, je commence à chercher du travail, sérieusement."],
      ]],
      ["في الغرفة ديال آدم قبل ما ينعس", [
        ["Adam", "Bonjour, je m'appelle Adam. Je cherche du travail. Je peux apprendre vite."],
        ["Adam", "Allez, demain est un autre jour. Je vais y arriver."],
      ]],
    ],
    [
      ["T'inquiète, ça va aller.", "ما تخافش، غادي يكون كلشي مزيان.", "street"],
      ["Je suis nouveau dans le quartier.", "أنا جديد في هاد الحومة.", "safe"],
      ["Vous pouvez faire un petit prix ?", "واش تقدر تنقص شوية في الثمن؟", "safe"],
      ["Tu me sauves la vie !", "نتا عتقتيني من مشكل كبير.", "street"],
      ["Je parle français doucement, désolé.", "كنهضر بالفرنسية بشوية، سمح ليا.", "safe"],
      ["Carrément !", "بصح بزاف، متافق معاك تماما.", "understand"],
    ],
    {
      promptDarija: "قدم راسك لجار جديد: قول شكون نتا، منين جيتي، وشنو كتقلب عليه، وطلب منو يعاونك تلقى قهوة قريبة.",
      model: [
        "Bonjour, je m'appelle Adam, je suis nouveau dans le quartier.",
        "Je viens du Maroc et je cherche du travail.",
        "Je parle français doucement, mais j'apprends vite.",
        "Vous connaissez un café simple et pas cher, près d'ici ?",
      ],
    },
  ),
  ep(
    2,
    "Le marché et les sous",
    "السوق والفلوس",
    "آدم كيمشي للسوق مع كريم وكيتعلم يهضر على الثمن بلا ما يتحشم. كيتعرف على نادية اللي كتبيع الخضرة، وعلى ياسين اللي كيوصل الطلبات، وكيكتشف بلي الفلوس قليلة والخدمة خاصها تجي بسرعة.",
    "A1",
    [
      ["في القهوة في الصباح", [
        ["Karim", "Alors, bien dormi dans ta nouvelle chambre ?"],
        ["Adam", "Oui, mais le matin, les voisins font du bruit, on entend tout."],
      ]],
      ["في القهوة في الصباح", [
        ["Karim", "C'est la vie d'ici, mon pote. Aujourd'hui, on va au marché."],
        ["Adam", "D'accord, mais je dois faire attention, j'ai pas beaucoup de sous.", "هاد الكلمة ديال الفلوس كتقال بين الصحاب وفي الزنقة. مع مدير ولا في المصرف قول كلمة الفلوس العادية والمحترمة."],
      ]],
      ["في الطريق للسوق", [
        ["Adam", "Le marché, c'est moins cher que le magasin ?"],
        ["Karim", "Oui, surtout à la fin, quand ils veulent tout vendre."],
      ]],
      ["في السوق قدام الخضرة", [
        ["Nadia", "Bonjour les garçons ! Les tomates sont belles aujourd'hui."],
        ["Karim", "Salut Nadia ! Lui, c'est Adam, il vient d'arriver dans le quartier."],
        ["Adam", "Bonjour madame, enchanté. Vos tomates, c'est combien le kilo ?"],
      ]],
      ["في السوق قدام الخضرة", [
        ["Nadia", "Deux euros cinquante le kilo, mais pour toi, deux euros."],
        ["Adam", "Merci, c'est gentil. Je prends un kilo, et des pommes de terre aussi."],
      ], {
        promptDarija: "نادية نقصات ليك الثمن حيت نتا جديد. شنو غادي تقول؟",
        options: [
          { fr: "Merci beaucoup, vous êtes très gentille.", resultDarija: "نادية كتبتسم وكتزيدك حبة بلا ما تخلص، وولات كتعرفك بالسمية.", flag: "nadia-amie" },
          { fr: "D'accord, je prends.", resultDarija: "نادية كتعطيك الخضرة وكتكمل خدمتها، بلا ما تولي بيناتكم معرفة قريبة.", flag: "nadia-neutre" },
        ],
      }],
      ["في السوق حدا الفواكه", [
        ["Yassine", "Pardon, pardon, je passe avec le carton, faites attention !"],
        ["Adam", "Attention, le carton penche ! Je t'aide, attends."],
        ["Yassine", "Merci mec, t'as sauvé les oranges. Moi c'est Yassine."],
      ]],
      ["في السوق حدا الفواكه", [
        ["Adam", "Moi c'est Adam. Tu travailles ici, au marché ?"],
        ["Yassine", "Je livre pour les commerçants, je cours partout, toute la journée."],
      ]],
      ["في السوق حدا الخبز", [
        ["Karim", "Yassine connaît tous les patrons du quartier, il peut t'aider."],
        ["Yassine", "Tu cherches quoi, toi ? Un travail rapide ou un vrai travail ?"],
      ]],
      ["في السوق حدا الخبز", [
        ["Adam", "Un vrai travail, mais vite. Je peux faire la plonge, la cuisine, la livraison."],
        ["Yassine", "La plonge, c'est dur mais ça recrute toujours. Je vais demander pour toi."],
      ]],
      ["قدام محل الحلويات", [
        ["Sophie", "Adam ! Tu fais ton marché comme un vrai du quartier, maintenant."],
        ["Adam", "J'apprends, Sophie. Et je n'ai pas perdu ma clé aujourd'hui !"],
        ["Sophie", "Progrès ! La clé rouge, je m'en souviens encore."],
      ]],
      ["في الزنقة ونتوما راجعين", [
        ["Karim", "Tu vois, tu connais déjà Sophie, Nadia, Yassine. C'est bien."],
        ["Adam", "Oui, mais connaître les gens, ça paie pas le loyer."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Adam, le loyer, c'est le cinq du mois, ne l'oubliez pas."],
        ["Adam", "Oui madame, le cinq, je n'oublie pas. Je cherche du travail tous les jours."],
      ], {
        promptDarija: "السيدة لوروا كتفكرك بالكراء. شنو هو الجواب اللي يطمنها؟",
        options: [
          { fr: "Je comprends madame, je ferai tout pour payer à temps.", resultDarija: "السيدة لوروا كتهدن وكتقول ليك بلي كتثق فيك، وهاد الثقة غادي تنفعك من بعد.", flag: "leroy-confiance" },
          { fr: "Oui, oui, on verra.", resultDarija: "السيدة لوروا كتقلق وكتبقى تراقبك، حيت الجواب بان ليها ما فيه حتى اهتمام.", flag: "leroy-mefiance" },
        ],
      }],
      ["في المطبخ المشترك", [
        ["Adam", "Je cuisine simple : des pommes de terre, des tomates, des œufs."],
        ["Karim", "C'est déjà un repas. Quand t'auras un travail, on fêtera ça."],
      ]],
      ["في المطبخ المشترك", [
        ["Yassine", "Adam, j'ai parlé au patron du restaurant, rue des Lilas."],
        ["Adam", "Vraiment ? Il cherche quelqu'un ? Dis-moi vite !"],
      ]],
      ["في المطبخ المشترك", [
        ["Yassine", "Il cherche un plongeur pour le week-end. Tu dois passer demain matin."],
        ["Adam", "Demain matin ? D'accord. Je dois dire quoi, exactement ?"],
      ]],
      ["في القهوة في العشية", [
        ["Karim", "Tu dis : je suis motivé, je suis ponctuel, j'apprends vite."],
        ["Adam", "Motivé, ponctuel, j'apprends vite. Et je souris, c'est ça ?"],
        ["Karim", "Exactement. Le sourire, c'est la moitié du travail, ici."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Salut Karim ! C'est qui, ton nouvel ami ?"],
        ["Karim", "Lina ! Lui, c'est Adam, il vient d'arriver. Adam, Lina étudie et travaille au café le soir."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Bienvenue Adam. Si tu veux, on peut pratiquer ton français ensemble."],
        ["Adam", "Avec plaisir, Lina. Mon français est petit, mais ma volonté est grande."],
      ], {
        promptDarija: "لينا عرضات عليك تعاونك في الفرنسية. شنو غادي تجاوب؟",
        options: [
          { fr: "Merci Lina, ça m'aiderait beaucoup. Quand tu veux.", resultDarija: "لينا كتبتسم وكتواعدك بجلسة قريبة، وغادي تولي أهم وحدة كتعاونك.", flag: "lina-aide" },
          { fr: "Non merci, je me débrouille seul.", resultDarija: "لينا كتحترم جوابك ولكن كتبعد شوية، وكريم كيقول ليك ضيعتي فرصة زوينة.", flag: "lina-refus" },
        ],
      }],
      ["في الزنقة في الليل", [
        ["Adam", "Demain, le restaurant. Je suis un peu stressé, Karim."],
        ["Karim", "C'est normal, mon pote. Dors bien, arrive en avance, et ça va le faire.", "هاد التعبير كيتقال بين الصحاب باش تشجع واحد. مع مدير قول بلي غادي تدير خدمتك مزيان بكلام واضح ومحترم."],
      ]],
      ["في الغرفة ديال آدم قبل ما ينعس", [
        ["Adam", "Bonjour monsieur, je suis Adam. Je suis motivé et ponctuel."],
        ["Adam", "Je peux commencer demain, si vous voulez. Allez, je vais y arriver."],
      ]],
    ],
    [
      ["J'ai pas beaucoup de sous.", "ما عنديش فلوس بزاف.", "street"],
      ["C'est combien le kilo ?", "بشحال الكيلو؟", "safe"],
      ["Je cherche un vrai travail, mais vite.", "كنقلب على خدمة حقيقية، ولكن بسرعة.", "safe"],
      ["Ça va le faire.", "غادي تمشي الأمور مزيان.", "street"],
      ["Je ferai tout pour payer à temps.", "غادي ندير كلشي باش نخلص في الوقت.", "formal"],
      ["Il recrute toujours.", "ديما كيقلب على ناس يخدمو عندو.", "safe"],
    ],
    {
      promptDarija: "في السوق، سول على ثمن الخضرة، طلب تنقيص صغير بلطف، وشكر البائعة، ومن بعد قول لصاحبك بلي خاصك خدمة بسرعة.",
      model: [
        "Bonjour madame, les tomates, c'est combien le kilo ?",
        "C'est un peu cher pour moi, vous pouvez faire un petit prix ?",
        "Merci beaucoup, vous êtes très gentille.",
        "Je dois trouver un travail vite, pour payer mon loyer.",
      ],
    },
    "المفتاح الحمراء اللي ضاعت في الحلقة الأولى ولات ضحكة بين آدم وصوفي، وكريم بقى هو أول صاحب عرفو في الحومة.",
  ),
  ep(
    3,
    "L'essai au restaurant",
    "التجربة في المطعم",
    "آدم كيمشي يجرب الخدمة في المطعم اللي قال ليه ياسين عليه. كيتعلم كلمات المطبخ، كيغلط، كيصلح، وكيكتشف الفرق بين الهضرة مع الصحاب والهضرة مع المدير.",
    "A1",
    [
      ["قدام المطعم في الصباح", [
        ["Adam", "Bonjour monsieur, je suis Adam, Yassine m'a parlé de vous."],
        ["Yassine", "C'est lui, patron. Il est sérieux, je le connais du marché."],
      ]],
      ["في مدخل المطعم", [
        ["Sophie", "Adam ? Tu travailles ici, maintenant ? Je livre le pain tous les matins."],
        ["Adam", "Sophie ! C'est un essai aujourd'hui. Souhaite-moi bonne chance."],
      ]],
      ["في المطبخ", [
        ["Yassine", "Ici, c'est la plonge. Les assiettes sales arrivent vite, très vite."],
        ["Adam", "D'accord. Je lave, je rince, je range. C'est ça ?"],
      ]],
      ["في المطبخ", [
        ["Sophie", "Attention, l'eau est très chaude, mets les gants."],
        ["Adam", "Merci Sophie. Les gants, d'accord. Je commence."],
      ]],
      ["في المطبخ وقت الزحام", [
        ["Yassine", "Allez Adam, ça s'accumule ! Plus vite, mais sans casser !"],
        ["Adam", "Je fais de mon mieux, ça arrive de partout !"],
      ], {
        promptDarija: "الخدمة كثرات عليك في المطبخ. شنو غادي تقول بلا ما تعصب؟",
        options: [
          { fr: "Je vais vite, mais j'ai besoin d'une minute pour ranger.", resultDarija: "ياسين كيعاونك في الترتيب والمدير كيشوف بلي كتهضر بهدوء حتى في الزحام.", flag: "calme-cuisine" },
          { fr: "C'est trop, je peux pas !", resultDarija: "الجو كيتوتر والمدير كيبدا يشك واش تقدر تحمل ضغط الخدمة.", flag: "panique-cuisine" },
        ],
      }],
      ["في المطبخ وقت الزحام", [
        ["Adam", "Pardon, cette assiette est encore sale, je la relave."],
        ["Yassine", "Bien vu. Ici, on ne laisse rien passer, le patron regarde tout."],
      ]],
      ["في المطبخ", [
        ["Sophie", "Tu tiens le coup ? Le premier jour, c'est toujours le plus dur."],
        ["Adam", "Je tiens, mais mes bras sont fatigués. C'est du sport !"],
        ["Sophie", "Bois de l'eau, respire. Après le service, ça se calme."],
      ]],
      ["في المطبخ من بعد الزحام", [
        ["Yassine", "Tu t'es bien débrouillé, mec. Le patron a remarqué."],
        ["Adam", "Vraiment ? J'ai cassé un verre, quand même..."],
      ]],
      ["في المطبخ من بعد الزحام", [
        ["Yassine", "Un verre, c'est rien. Tout le monde casse un verre ici."],
        ["Adam", "Je l'ai dit tout de suite, je n'ai pas caché. C'est important, non ?"],
      ]],
      ["في قاعة المطعم", [
        ["Sophie", "Le patron veut te parler. Reste calme, parle doucement."],
        ["Adam", "D'accord. Je dis merci, et je demande pour la suite."],
      ]],
      ["في قاعة المطعم", [
        ["Adam", "Merci pour l'essai, monsieur. J'ai beaucoup appris aujourd'hui."],
        ["Yassine", "Il dit que tu peux revenir samedi et dimanche, pour commencer."],
        ["Adam", "Samedi et dimanche, c'est parfait. Je serai là en avance."],
      ]],
      ["قدام المطعم", [
        ["Karim", "Alors ? Raconte, je veux tout savoir !"],
        ["Adam", "Je commence ce week-end ! C'est petit, mais c'est un début."],
      ], {
        promptDarija: "كريم فرحان ليك وبغا يحتفل. ولكن نتا عيان. شنو غادي تقول؟",
        options: [
          { fr: "On fête ça demain, là je suis crevé, je dois dormir.", resultDarija: "كريم كيتفهم وكيقول ليك غادي نحتافلو من بعد، وكترتاح لخدمة الغد.", flag: "repos-choisi" },
          { fr: "Allez, on sort toute la nuit !", resultDarija: "كتسهر بزاف وكتفيق عيان، والخدمة في الصباح كتولي صعيبة عليك.", flag: "nuit-blanche" },
        ],
      }],
      ["في الزنقة", [
        ["Karim", "Tu vois, Yassine avait raison, la plonge recrute toujours."],
        ["Adam", "Oui, mais je veux apprendre plus : la cuisine, le service, tout."],
      ]],
      ["في القهوة", [
        ["Lina", "Alors, ce premier essai ? Tu as parlé français au travail ?"],
        ["Adam", "Oui, mais au travail, je parle autrement qu'avec Karim."],
        ["Lina", "Exactement. Avec le patron, phrases complètes et respectueuses. Avec les amis, tu peux raccourcir.", "هنا الفرق واضح: مع المدير كلام كامل ومحترم، ومع الصحاب كلام قصير وسريع. ما تخلطش بيناتهم."],
      ]],
      ["في القهوة", [
        ["Adam", "Avec Karim je dis : t'inquiète. Avec le patron, jamais."],
        ["Lina", "Tu as tout compris. C'est ça, le vrai français de la vie."],
      ]],
      ["في القهوة", [
        ["Karim", "Eh, moi je suis ton professeur de rue, alors !"],
        ["Lina", "Professeur de rue, oui, mais parfois tu lui apprends des bêtises."],
        ["Adam", "Vous êtes drôles, tous les deux. Je suis bien, ici."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Adam, vous avez l'air fatigué, mais content. Bonne nouvelle ?"],
        ["Adam", "Oui madame, je commence un travail ce week-end, au restaurant."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Je suis contente pour vous. Le loyer du cinq, alors, ça ira ?"],
        ["Adam", "Ça ira, madame. Petit à petit, mais ça ira."],
      ], {
        promptDarija: "السيدة لوروا سولاتك على الكراء مرة أخرى. شنو غادي تجاوب؟",
        options: [
          { fr: "Je commence à travailler, je vous paierai à temps, promis.", resultDarija: "السيدة لوروا كتبتسم وكتزيد تثق فيك، حيت كلامك واضح وصادق.", flag: "leroy-confiance-2" },
          { fr: "T'inquiète, ça va le faire.", resultDarija: "السيدة لوروا كتستغرب من هاد الكلام ديال الصحاب معاها، وكتبقى شاكة شوية.", flag: "leroy-registre" },
        ],
      }],
      ["في الغرفة ديال آدم", [
        ["Adam", "Samedi, dimanche, le restaurant. Je dois préparer mes affaires."],
        ["Adam", "Motivé, ponctuel, j'apprends vite. Ça marche, cette phrase."],
      ]],
      ["في الغرفة ديال آدم قبل ما ينعس", [
        ["Adam", "Premier travail, premiers sous bientôt. Je vais appeler ma mère demain."],
        ["Adam", "Allez, je dors. Demain, je continue d'apprendre."],
      ]],
    ],
    [
      ["Je fais de mon mieux.", "كندير اللي قدرت عليه.", "safe"],
      ["Ça s'accumule !", "الخدمة كتجمع وكتكبر عليا.", "street"],
      ["Je tiens le coup.", "باقي صابر وكملت رغم التعب.", "street"],
      ["Je serai là en avance.", "غادي نكون تماك قبل الوقت.", "formal"],
      ["C'est un début.", "هادي غير البداية.", "safe"],
      ["Je suis crevé.", "أنا عيان بزاف.", "street"],
    ],
    {
      promptDarija: "نتا في تجربة خدمة: قدم راسك للمدير، قول بلي تقدر تبدا في آخر الأسبوع، وبلي غادي توصل قبل الوقت وتتعلم بسرعة.",
      model: [
        "Bonjour monsieur, je suis Adam, je cherche du travail.",
        "Je peux commencer ce week-end, samedi et dimanche.",
        "Je serai là en avance, et j'apprends vite.",
        "Merci pour l'essai, je ferai de mon mieux.",
      ],
    },
    "ياسين اللي تعرف عليه آدم في السوق هو اللي جاب ليه التجربة، وصوفي بقات كتضحك معاه على المفتاح الحمراء.",
  ),
  ep(
    4,
    "Le train qui ne vient pas",
    "القطار اللي ما جاش",
    "القطار كيوقف وآدم خاصو يوصل للخدمة في الوقت. كيتعلم يسول على الطريق، يهضر مع الناس في المحطة، ويطلب المساعدة بلا ما يخاف، ولينا كتعاونو من بعيد بالهاتف.",
    "A1",
    [
      ["في محطة القطار في الصباح", [
        ["Adam", "Quoi ? Le train est annulé ? Mais je dois aller au travail !"],
        ["Nadia", "Adam ? Toi aussi tu es bloqué ici ? C'est la grève aujourd'hui."],
      ]],
      ["في محطة القطار", [
        ["Adam", "Nadia ! Je dois être au restaurant dans une heure. Je fais comment ?"],
        ["Nadia", "Il y a un bus de remplacement, là-bas, mais il y a beaucoup de monde."],
      ]],
      ["قدام لوحة المواقيت", [
        ["Adam", "Excusez-moi monsieur, le bus pour le centre, il part d'où ?"],
        ["Yassine", "Adam, c'est moi ! Je livre près d'ici. Monte, je te dépose."],
      ]],
      ["في زنقة حدا المحطة", [
        ["Adam", "Yassine, tu me sauves encore. Mais ton travail, alors ?"],
        ["Yassine", "C'est sur ma route, t'inquiète. Accroche-toi, on y va."],
      ]],
      ["في الطريق", [
        ["Adam", "La grève, ça arrive souvent, ici ?"],
        ["Yassine", "Parfois. Il faut toujours un plan B, mon ami. Toujours."],
      ], {
        promptDarija: "ياسين قال ليك خاص ديما خطة ثانية. شنو غادي تدير من هنا لقدام؟",
        options: [
          { fr: "Je partirai plus tôt, comme ça je serai tranquille.", resultDarija: "كتوصل قبل الوقت من بعد، والمدير كيلاحظ بلي وليتي منظم.", flag: "plan-b" },
          { fr: "On verra, ça ira.", resultDarija: "كتتعطل مرة أخرى من بعد وكتندم حيت ما سمعتيش النصيحة.", flag: "sans-plan" },
        ],
      }],
      ["قدام المطعم", [
        ["Adam", "Merci Yassine, je suis à l'heure grâce à toi."],
        ["Yassine", "De rien. Ce soir, tu me raconteras. Bon courage !"],
      ]],
      ["في المطبخ", [
        ["Sophie", "Tu es là ! On a cru que la grève t'avait bloqué."],
        ["Adam", "Yassine m'a déposé. J'ai eu de la chance, aujourd'hui."],
      ]],
      ["في المطبخ وقت الزحام", [
        ["Sophie", "Allez, le service commence. Tu connais la plonge, maintenant."],
        ["Adam", "Je connais. Laver, rincer, ranger, et sourire."],
      ]],
      ["في المطبخ من بعد الزحام", [
        ["Adam", "Aujourd'hui, c'était plus facile. Je comprends les mots du travail."],
        ["Sophie", "Tu progresses vite. Le patron l'a dit aussi, tu sais."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Alors, ce train annulé ? Tu as paniqué ou pas ?"],
        ["Adam", "Un peu, mais j'ai demandé aux gens. Avant, j'aurais eu peur de parler."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "C'est ça, progresser : oser demander. Même avec des phrases simples."],
        ["Adam", "Excusez-moi, le bus part d'où ? Cette phrase m'a sauvé."],
      ]],
      ["في القهوة في العشية", [
        ["Karim", "Et moi, je suis où dans cette histoire ? Personne m'appelle !"],
        ["Adam", "Toi, tu dormais, Karim. Je te connais, maintenant."],
        ["Karim", "Touché. C'est vrai, je dormais comme un bébé.", "الاعتراف بالغلط بضحك كيكون بين الصحاب. مع مدير اعترف بهدوء وبكلام كامل، بلا ضحك زايد."],
      ], {
        promptDarija: "كريم كيضحك معاك وكيعترف بلي كان ناعس. شنو غادي تجاوبو؟",
        options: [
          { fr: "Je savais ! Allez, le café est pour moi aujourd'hui.", resultDarija: "كريم كيضحك وكتحس بلي وليتو صحاب بصح، كتضحكو على بعضياتكم بلا حساسية.", flag: "karim-blague" },
          { fr: "Ce n'est pas sérieux, Karim.", resultDarija: "الجو كيبرد شوية وكريم كيسكت، حيت حس بلي حكمتي عليه.", flag: "karim-froid" },
        ],
      }],
      ["في الزنقة في العشية", [
        ["Nadia", "Adam, demain le marché ouvre tôt. Tu passes me dire bonjour ?"],
        ["Adam", "Bien sûr Nadia. Tes tomates sont les meilleures du quartier."],
      ]],
      ["في السوق", [
        ["Nadia", "Tu parles mieux qu'au premier jour, tu sais ?"],
        ["Adam", "Merci. J'écoute les gens, je répète les phrases, ça rentre."],
      ]],
      ["في السوق", [
        ["Yassine", "Adam, le patron cherche quelqu'un pour plus d'heures, bientôt."],
        ["Adam", "Plus d'heures ? Je suis prêt. Tu peux lui dire que je suis motivé."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Vous rentrez tard, Adam. Le travail se passe bien ?"],
        ["Adam", "Oui madame, je travaille le week-end, et peut-être plus bientôt."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "C'est bien. Vous savez, au début, j'avais un peu peur pour le loyer."],
        ["Adam", "Je comprends, madame. Je veux être quelqu'un de sérieux, ici."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Plan B, toujours un plan B. Je pars plus tôt demain."],
        ["Adam", "Et je note les phrases nouvelles : annulé, remplacement, bloqué."],
      ], {
        promptDarija: "عندك شوية الوقت في الليل. شنو غادي تدير؟",
        options: [
          { fr: "Je révise mes phrases et je dors tôt.", resultDarija: "كتنعس مزيان وكتفيق نشيط، والفرنسية ديالك كتزيد تتحسن.", flag: "revision-soir" },
          { fr: "Je regarde mon téléphone jusqu'à très tard.", resultDarija: "كتفيق عيان وكتنسى الكلمات اللي تعلمتي في النهار.", flag: "telephone-tard" },
        ],
      }],
      ["في محطة القطار في الصباح الموالي", [
        ["Adam", "Aujourd'hui, le train marche. Et je suis en avance, en plus."],
        ["Nadia", "Tu as appris la leçon du plan B, à ce que je vois !"],
      ]],
      ["في القطار", [
        ["Adam", "Excusez-moi, cette place est libre ?"],
        ["Nadia", "Assieds-toi, Adam. Raconte-moi ton travail au restaurant."],
        ["Adam", "Avec plaisir. Ça commence à ressembler à une vraie vie, ici."],
      ]],
    ],
    [
      ["Le train est annulé.", "القطار تلغى وما غاديش يمشي.", "safe"],
      ["Je suis bloqué ici.", "أنا حاصل هنا وما قدرتش نتحرك.", "street"],
      ["Il faut toujours un plan B.", "خاص ديما تكون عندك خطة ثانية.", "safe"],
      ["Cette place est libre ?", "واش هاد البلاصة خاوية؟", "safe"],
      ["J'ai eu de la chance.", "كان عندي الزهر.", "safe"],
      ["Oser demander.", "تجرأ وتسول بلا خوف.", "safe"],
    ],
    {
      promptDarija: "القطار تلغى ونتا خاصك توصل للخدمة: سول على الحافلة، قول بلي راك مستعجل، وطلب المساعدة بلطف.",
      model: [
        "Excusez-moi, le train est annulé, je dois aller au travail.",
        "Le bus de remplacement, il part d'où, s'il vous plaît ?",
        "Je suis un peu pressé, vous pouvez m'aider ?",
        "Merci beaucoup, vous me sauvez la journée.",
      ],
    },
    "ياسين عاود عتق آدم كيفما عتقو في السوق، ونادية ولات وجه معروف عندو في المحطة والسوق.",
  ),
  ep(
    5,
    "L'appel qui fait peur",
    "المكالمة اللي كتخوف",
    "الهاتف كيصوني وآدم خاصو يجاوب على واحد كيقلب على خدام. كيخاف يغلط في الكلام الرسمي، ولينا وكريم كيعاونوه يتدرب قبل ما يعاود يتصل.",
    "A2",
    [
      ["في الغرفة ديال آدم في الصباح", [
        ["Adam", "Allô ? Oui, c'est moi. Pardon, vous pouvez répéter doucement ?"],
        ["Lina", "C'était qui ? Tu as l'air tout pâle, Adam."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Un monsieur pour un travail. Il parlait vite, j'ai presque rien compris."],
        ["Lina", "Il a dit quoi, exactement ? Raconte-moi les mots que tu as entendus."],
      ]],
      ["في القهوة", [
        ["Karim", "Un recruteur t'appelle et tu paniques ? Mon pote, respire !"],
        ["Adam", "Au téléphone, je vois pas le visage, c'est plus dur pour moi."],
      ]],
      ["في القهوة", [
        ["Lina", "Alors on s'entraîne. Je joue le recruteur, tu réponds calmement."],
        ["Adam", "D'accord. Mais sois gentille, hein, pas trop vite."],
      ]],
      ["في القهوة وقت التدريب", [
        ["Lina", "Bonjour, je vous appelle pour le poste. Vous êtes disponible quand ?"],
        ["Adam", "Bonjour madame, je suis disponible tout de suite, même le week-end."],
      ], {
        promptDarija: "لينا كتمثل دور اللي كيقلب على خدام. شنو هو الجواب الأفضل؟",
        options: [
          { fr: "Je suis disponible immédiatement, y compris les week-ends et les soirs.", resultDarija: "لينا كتبتسم وكتقول ليك هادا هو الكلام اللي كيبغيو يسمعوه.", flag: "appel-pro" },
          { fr: "Ouais, quand tu veux, t'inquiète.", resultDarija: "لينا كتوقف التدريب وكتقول ليك هاد الكلام ديال الصحاب غادي يضيع ليك الخدمة.", flag: "appel-rue" },
        ],
      }],
      ["في القهوة وقت التدريب", [
        ["Lina", "Vous avez de l'expérience dans la restauration ?"],
        ["Adam", "Oui, je travaille déjà le week-end dans un restaurant, à la plonge et en cuisine."],
      ]],
      ["في القهوة وقت التدريب", [
        ["Karim", "Et si il te demande tes qualités, tu dis quoi ?"],
        ["Adam", "Je suis sérieux, ponctuel, et j'apprends vite. Et je souris."],
        ["Karim", "Le sourire au téléphone, ça s'entend, tu sais."],
      ]],
      ["في الزنقة", [
        ["Adam", "Je vais le rappeler. Cette fois, je suis prêt."],
        ["Lina", "Note les phrases avant d'appeler. Et parle lentement, c'est permis."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Bonjour monsieur, je vous rappelle pour le poste. Je suis Adam."],
        ["Adam", "Oui, je suis disponible. Demain matin pour un entretien ? C'est parfait."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Lina, ça a marché ! Entretien demain, à dix heures."],
        ["Lina", "Bravo ! Tu vois, préparé, tu peux tout faire au téléphone."],
      ]],
      ["في المخبزة", [
        ["Sophie", "Un entretien demain ? Je te prépare un café, ça se fête."],
        ["Adam", "Merci Sophie. Je dois préparer mes papiers et ma tenue."],
      ]],
      ["في المخبزة", [
        ["Sophie", "Une chemise propre, des chaussures propres, et ton sourire."],
        ["Adam", "Et arriver en avance. Le plan B, toujours le plan B."],
      ], {
        promptDarija: "المقابلة غدا في الصباح. شنو غادي تدير في الليل؟",
        options: [
          { fr: "Je prépare mes affaires et je dors tôt.", resultDarija: "كتفيق مرتاح ووجهك صافي، وكتوصل للمقابلة ونتا هادئ.", flag: "entretien-prepare" },
          { fr: "Je sors avec Karim jusqu'à tard.", resultDarija: "كتفيق عيان وكتنسى نص الكلام اللي تدربتي عليه.", flag: "entretien-fatigue" },
        ],
      }],
      ["في درج العمارة", [
        ["Mme Leroy", "Vous avez l'air concentré, Adam. Un rendez-vous important ?"],
        ["Adam", "Un entretien demain, madame. Je croise les doigts."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Je suis sûre que ça ira. Vous êtes sérieux, ça se voit."],
        ["Adam", "Merci madame, ça me donne du courage."],
      ]],
      ["في السوق", [
        ["Nadia", "Adam, pour demain, prends ces oranges, c'est pour la chance."],
        ["Adam", "Nadia, tu es trop gentille. Je te raconterai tout après."],
      ]],
      ["في السوق", [
        ["Yassine", "L'entretien, c'est où ? Je peux te déposer si c'est loin."],
        ["Adam", "Merci Yassine, mais je vais y aller seul, comme un grand."],
        ["Yassine", "Comme un grand, d'accord. Mais appelle-moi après, hein."],
      ]],
      ["في القهوة في العشية", [
        ["Karim", "Répète encore une fois : bonjour, je suis Adam, je suis motivé."],
        ["Adam", "Bonjour, je suis Adam, je suis motivé et disponible tout de suite."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Parfait. Et si tu ne comprends pas une question ?"],
        ["Adam", "Je dis : pardon, vous pouvez répéter plus lentement, s'il vous plaît ?"],
        ["Lina", "Exactement. Demander, ce n'est pas une faiblesse, c'est intelligent.", "طلب الإعادة بكلام محترم كيبين بلي نتا مهتم. ما تقولش غير ما فهمتش وسكت، حيت غادي يبان بحال ما مهتمش."],
      ]],
      ["في الغرفة ديال آدم في الليل", [
        ["Adam", "Chemise propre, papiers prêts, phrases prêtes. Je peux dormir."],
        ["Adam", "Demain, je parle doucement, je souris, et je dis la vérité."],
      ]],
      ["قدام باب العمارة في الصباح الموالي", [
        ["Karim", "Allez champion, on croit en toi, tout le quartier !"],
        ["Adam", "Merci les amis. Je vous appelle juste après l'entretien."],
      ]],
    ],
    [
      ["Vous pouvez répéter plus lentement ?", "واش تقدر تعاود بشوية عليك؟", "formal"],
      ["Je suis disponible tout de suite.", "أنا موجود نبدا دابا.", "formal"],
      ["Je vous rappelle pour le poste.", "كنعاود نتصل بيك على قبل الخدمة.", "formal"],
      ["Je croise les doigts.", "كنتمنى يكون عندي الزهر.", "street"],
      ["Ça s'entend au téléphone.", "كيبان حتى من الصوت في الهاتف.", "safe"],
      ["Comme un grand.", "بوحدي بلا مساعدة، بحال الكبار.", "street"],
    ],
    {
      promptDarija: "واحد كيقلب على خدام اتصل بيك: جاوب باحترام، قول بلي راك موجود تبدا دابا، وطلب منو يعاود بشوية إلا ما فهمتيش.",
      model: [
        "Bonjour monsieur, je suis Adam, merci pour votre appel.",
        "Je suis disponible tout de suite, même le week-end.",
        "Pardon, vous pouvez répéter plus lentement, s'il vous plaît ?",
        "Demain matin pour un entretien, c'est parfait pour moi.",
      ],
    },
    "آدم استعمل خطة ثانية اللي تعلمها نهار القطار، ولينا ولات هي اللي كتدربو على الكلام الرسمي.",
  ),
  ep(
    6,
    "L'eau dans la cuisine",
    "الماء في المطبخ",
    "الماء كيبدا يقطر من السقف في المطبخ وآدم خاصو يهضر مع السيدة لوروا بلا ما يخسر العلاقة معاها. كيتعلم يطلب الإصلاح بلطف ويقترح يعاون بيديه.",
    "A2",
    [
      ["في المطبخ المشترك في الصباح", [
        ["Adam", "Oh non, de l'eau par terre... Ça goutte du plafond !"],
        ["Karim", "Mets un seau, vite, sinon ça va inonder partout."],
      ]],
      ["في المطبخ المشترك", [
        ["Adam", "Je dois prévenir Mme Leroy. Mais comment le dire sans l'énerver ?"],
        ["Karim", "Calmement, mon pote. Les faits, pas les reproches."],
      ]],
      ["قدام باب السيدة لوروا", [
        ["Adam", "Bonjour madame, excusez-moi de vous déranger. Il y a une fuite dans la cuisine."],
        ["Mme Leroy", "Une fuite ? Encore ? Montrez-moi ça, Adam."],
      ]],
      ["في المطبخ المشترك", [
        ["Mme Leroy", "Ah oui, ça goutte bien. C'est le tuyau du voisin du dessus."],
        ["Adam", "J'ai mis un seau et j'ai essuyé par terre, en attendant."],
      ]],
      ["في المطبخ المشترك", [
        ["Mme Leroy", "Merci Adam. Le plombier peut venir jeudi, pas avant."],
        ["Adam", "Jeudi, d'accord. En attendant, je surveille le seau tous les jours."],
      ], {
        promptDarija: "الإصلاح غادي يتعطل حتى ليوم الخميس. شنو غادي تقول للسيدة لوروا؟",
        options: [
          { fr: "Ce n'est pas grave madame, je surveille en attendant jeudi.", resultDarija: "السيدة لوروا كتشكرك وكتقول بلي نتا أحسن واحد سكن عندها من شحال هادي.", flag: "leroy-gratitude" },
          { fr: "Jeudi ? C'est trop tard, il faut réparer maintenant !", resultDarija: "السيدة لوروا كتتعصب وكتقول ليك إلا ما عجبكش الحال تقدر تمشي.", flag: "leroy-colere" },
        ],
      }],
      ["في القهوة", [
        ["Lina", "Tu as bien parlé à Mme Leroy. Calme et clair, c'est la clé."],
        ["Adam", "Avant, j'aurais eu peur. Maintenant, je dis les choses simplement."],
      ]],
      ["في القهوة", [
        ["Karim", "Moi, avec ma propriétaire, je crie, et après je regrette."],
        ["Lina", "Toi, Karim, tu dois apprendre d'Adam, pour une fois !"],
        ["Karim", "Touché encore. Adam devient le sage du quartier."],
      ]],
      ["في السوق", [
        ["Nadia", "Alors, cette fuite ? Tu nages dans ta cuisine ?"],
        ["Adam", "Presque ! Mais le seau fait son travail, et moi aussi."],
      ]],
      ["في المخبزة", [
        ["Sophie", "Si tu as besoin d'eau chaude, passe à la boulangerie, Adam."],
        ["Adam", "Merci Sophie. Tout le quartier m'aide, c'est incroyable."],
      ]],
      ["في المطبخ المشترك في الليل", [
        ["Yassine", "Je connais un plombier, un cousin à moi, il peut passer plus tôt."],
        ["Adam", "Vraiment ? Je demande à Mme Leroy si elle est d'accord."],
      ]],
      ["قدام باب السيدة لوروا", [
        ["Adam", "Madame, Yassine connaît un plombier qui peut venir demain. Ça vous va ?"],
        ["Mme Leroy", "Demain ? Bien sûr que ça me va ! Vous êtes plein de ressources, Adam."],
      ]],
      ["في المطبخ المشترك", [
        ["Yassine", "Mon cousin dit que c'est un petit joint, rien de grave."],
        ["Adam", "Un petit joint, mais beaucoup d'eau. Je regarde, j'apprends."],
      ], {
        promptDarija: "السباك كيصلح ونتا حداه. شنو غادي تدير؟",
        options: [
          { fr: "Je peux vous aider ? Je tiens la lampe et je passe les outils.", resultDarija: "السباك كيضحك وكيعلمك شوية، وكتولي عندك مهارة جديدة تنفعك.", flag: "aide-plombier" },
          { fr: "Je regarde mon téléphone en attendant.", resultDarija: "كتضيع فرصة تتعلم، والسيدة لوروا كتلاحظ بلي ما مهتمش.", flag: "telephone-fuite" },
        ],
      }],
      ["في المطبخ المشترك من بعد الإصلاح", [
        ["Mme Leroy", "C'est réparé ! Merci Adam, merci Yassine. Le thé est pour moi."],
        ["Adam", "Avec plaisir, madame. Un thé, ça se refuse pas.", "هاد التعبير خفيف وكيقال في جو ودي. مع مدير في اجتماع رسمي قول الشكر بكلام كامل ومحترم."],
      ]],
      ["في صالون السيدة لوروا", [
        ["Mme Leroy", "Vous savez, Adam, au début je ne savais pas si vous resteriez."],
        ["Adam", "Moi non plus, madame. Mais ce quartier est devenu ma maison."],
      ]],
      ["في صالون السيدة لوروا", [
        ["Mme Leroy", "Votre entretien, alors ? Vous ne m'avez pas raconté."],
        ["Adam", "Ça s'est bien passé. J'attends leur réponse cette semaine."],
      ]],
      ["في الزنقة في العشية", [
        ["Karim", "Thé chez Mme Leroy ! Tu es officiellement du quartier, mon pote."],
        ["Adam", "Officiellement, oui. Et toi, tu dois apprendre à parler calmement."],
        ["Karim", "D'accord, professeur Adam. Première leçon quand ?"],
      ]],
      ["في القهوة", [
        ["Lina", "Tu te rends compte du chemin ? Premier jour, tu perdais ta clé."],
        ["Adam", "Et maintenant, je répare les fuites et je bois le thé avec la propriétaire."],
      ]],
      ["في القهوة", [
        ["Sophie", "La clé rouge ! Je la garde en souvenir dans ma tête."],
        ["Adam", "Moi aussi. C'est le début de mon histoire ici."],
      ]],
      ["في الغرفة ديال آدم في الليل", [
        ["Adam", "Une fuite, un seau, un thé. La vie ici m'apprend tout, petit à petit."],
        ["Adam", "Demain, j'attends la réponse pour le travail. Je croise les doigts."],
      ]],
      ["في درج العمارة في الصباح الموالي", [
        ["Mme Leroy", "Adam, une lettre pour vous ! Ça a l'air officiel."],
        ["Adam", "Une lettre ? Pour moi ? Merci madame, je l'ouvre tout de suite."],
      ]],
    ],
    [
      ["Il y a une fuite dans la cuisine.", "كاين تسرب ديال الماء في المطبخ.", "safe"],
      ["Excusez-moi de vous déranger.", "سمح ليا إلا قلقتك.", "formal"],
      ["En attendant, je surveille.", "في الانتظار، أنا كنراقب.", "safe"],
      ["Ça vous va ?", "واش هاد الشي مناسب ليك؟", "safe"],
      ["Les faits, pas les reproches.", "قول شنو وقع، بلا ما تلوم الناس.", "safe"],
      ["Plein de ressources.", "عندو حلول لكل مشكل.", "safe"],
    ],
    {
      promptDarija: "كاين ماء كيقطر في المطبخ: خبر مولات الدار بلطف، قول شنو درتي في الانتظار، واقترح حل يعاونها.",
      model: [
        "Bonjour madame, excusez-moi de vous déranger.",
        "Il y a une fuite dans la cuisine, ça goutte du plafond.",
        "J'ai mis un seau et j'ai essuyé par terre, en attendant.",
        "Je connais quelqu'un qui peut réparer demain, ça vous va ?",
      ],
    },
    "الثقة اللي بناها آدم مع السيدة لوروا من نهار الكراء هي اللي خلاتها تسمع ليه بهدوء نهار التسرب.",
  ),
  ep(
    7,
    "Le match du dimanche",
    "لعبة الكرة نهار الأحد",
    "الصحاب كيلعبو الكرة نهار الأحد وياسين كيتعطب في رجلو. آدم كيتعلم يهضر على الألم، يعاون صاحبو، ويمشي معاه عند الصيدلية بلا ما يخاف من الكلمات الصعاب.",
    "A2",
    [
      ["في ملعب الحومة في الصباح", [
        ["Karim", "Allez Adam, aujourd'hui tu joues avec nous, pas d'excuse !"],
        ["Adam", "Je joue, mais doucement, je travaille demain, moi."],
      ]],
      ["في ملعب الحومة", [
        ["Yassine", "Moi je cours vite, personne me rattrape, regardez ça !"],
        ["Lina", "Yassine, fais attention, le terrain est glissant après la pluie."],
      ]],
      ["في ملعب الحومة", [
        ["Adam", "Yassine ! Ça va ? Tu es tombé fort, là."],
        ["Yassine", "Aïe, ma cheville... Je peux pas poser le pied."],
      ]],
      ["في ملعب الحومة", [
        ["Karim", "On arrête le match. Adam, aide-moi à le porter jusqu'au banc."],
        ["Adam", "Doucement, Yassine, appuie-toi sur moi. On y va lentement."],
      ]],
      ["حدا الملعب", [
        ["Lina", "Il faut de la glace et peut-être un médecin. La cheville gonfle."],
        ["Yassine", "Un médecin ? Non, ça va passer, je suis solide, moi."],
      ], {
        promptDarija: "ياسين ما بغاش يمشي عند الطبيب ورجلو كتنفخ. شنو غادي تقول ليه؟",
        options: [
          { fr: "Écoute, on va à la pharmacie, ils vont regarder. C'est plus sûr.", resultDarija: "ياسين كيقبل حيت هضرتي معاه بهدوء، والصيدلية كتلقى بلي خاصو راحة.", flag: "pharmacie-oui" },
          { fr: "Comme tu veux, c'est ton pied.", resultDarija: "ياسين كيبقى موجوع في الليل وكيندم، ونتا كتحس بلي كان خاصك تصر شوية.", flag: "pharmacie-non" },
        ],
      }],
      ["في الطريق للصيدلية", [
        ["Adam", "Tu as mal où, exactement ? Ici, ou plus haut ?"],
        ["Yassine", "Ici, sur le côté. Quand je bouge, ça tire fort."],
      ]],
      ["في الصيدلية", [
        ["Nadia", "Yassine ? Qu'est-ce qui t'arrive, mon garçon ?"],
        ["Adam", "Nadia, tu travailles aussi ici ? Il s'est tordu la cheville au foot."],
        ["Nadia", "Le dimanche, je donne un coup de main ici. Asseyez-le, je regarde."],
      ]],
      ["في الصيدلية", [
        ["Nadia", "C'est une entorse légère. Glace, repos, et pas de livraison pendant trois jours."],
        ["Yassine", "Trois jours sans travailler ? Mais mes clients, alors ?"],
      ]],
      ["في الصيدلية", [
        ["Adam", "Je peux faire tes livraisons le soir, après mon travail."],
        ["Yassine", "Tu ferais ça pour moi ? Mec, tu es un vrai frère.", "هاد الكلمات ديال القرب كتقال بين الصحاب المقربين. ما تقولهاش لمدير ولا لشي واحد ما كتعرفوش مزيان."],
        ["Adam", "Tu m'as aidé pour le travail, pour le train. C'est normal."],
      ]],
      ["في الزنقة", [
        ["Karim", "Adam livre le soir, moi je l'aide le matin. On s'organise."],
        ["Lina", "C'est ça, un quartier : quand un tombe, les autres le relèvent."],
      ]],
      ["في القهوة في العشية", [
        ["Sophie", "Yassine, tu dois te reposer. Je t'apporte à manger demain."],
        ["Yassine", "Vous êtes tous trop gentils. Je vais pleurer, moi."],
      ]],
      ["في القهوة في العشية", [
        ["Adam", "Pleure pas, repose-toi. Dans trois jours, tu cours encore."],
        ["Karim", "Et dimanche prochain, on rejoue, mais doucement, promis."],
      ], {
        promptDarija: "ياسين حزين حيت ما غاديش يخدم ثلاثة أيام. كيفاش غادي تواسيه؟",
        options: [
          { fr: "Trois jours, c'est rien. On s'occupe de tout, toi tu te reposes.", resultDarija: "ياسين كيهدن وكيبتسم، وكيحس بلي الصحاب واقفين معاه بصح.", flag: "yassine-reconfort" },
          { fr: "C'est de ta faute, tu courais trop vite.", resultDarija: "ياسين كيسكت وكيحس باللوم وهو موجوع، والجو كيبرد بيناتكم.", flag: "yassine-blame" },
        ],
      }],
      ["في درج العمارة", [
        ["Mme Leroy", "Adam, vous rentrez avec un sac de livraison ? Encore un travail ?"],
        ["Adam", "C'est pour aider Yassine, madame. Il s'est fait mal à la cheville."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Vous aidez tout le monde, vous. Faites attention à vous aussi."],
        ["Adam", "Oui madame, je fais attention. Merci de vous inquiéter pour moi."],
      ]],
      ["في زنقة الحومة في الليل", [
        ["Adam", "Bonsoir madame, c'est la livraison pour vous, de la part de Yassine."],
        ["Nadia", "Adam, c'est toi qui livres ? Yassine a de la chance de t'avoir."],
      ]],
      ["في زنقة الحومة في الليل", [
        ["Adam", "Il m'a aidé au début, Nadia. Maintenant, c'est mon tour."],
        ["Nadia", "C'est comme ça que ça marche, ici. On se rend la pareille."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Cheville, entorse, gonfler, se reposer. Des mots nouveaux, encore."],
        ["Adam", "Chaque jour, la vie m'apprend des phrases que l'école ne donne pas."],
      ]],
      ["في ملعب الحومة من بعد ثلاثة أيام", [
        ["Yassine", "Regardez, je marche ! Doucement, mais je marche."],
        ["Karim", "Le champion est de retour. Le match dimanche, alors ?"],
      ], {
        promptDarija: "ياسين برا وبغا يلعب نهار الأحد. شنو غادي تقول ليه؟",
        options: [
          { fr: "Tu regardes dimanche, tu joues la semaine prochaine. D'accord ?", resultDarija: "ياسين كيضحك وكيقبل، حيت حس بلي كتخاف عليه بصح.", flag: "yassine-prudent" },
          { fr: "Allez, joue, tu es guéri maintenant !", resultDarija: "ياسين كيتوجع مرة أخرى وكتندمو بجوج حيت تسرعتو.", flag: "yassine-rechute" },
        ],
      }],
      ["في ملعب الحومة", [
        ["Lina", "Adam, tu sais que tu parles beaucoup mieux qu'au début ?"],
        ["Adam", "Je parle avec les gens tous les jours. C'est mon école, la rue."],
      ]],
      ["في القهوة في العشية", [
        ["Sophie", "À la santé de Yassine, et du quartier !"],
        ["Adam", "À la santé de nous tous. Ici, je me sens chez moi, maintenant."],
      ]],
    ],
    [
      ["Je me suis tordu la cheville.", "تلوات ليا رجلي من الكعب.", "safe"],
      ["Ça gonfle.", "كتنفخ وكتكبر.", "safe"],
      ["Appuie-toi sur moi.", "تسند عليا.", "safe"],
      ["On se rend la pareille.", "كنردو لبعضياتنا المعروف.", "street"],
      ["Donner un coup de main.", "يعاون واحد شوية.", "street"],
      ["C'est plus sûr.", "هادا أضمن وأسلم.", "safe"],
    ],
    {
      promptDarija: "صاحبك تعطب في رجلو: سولو فين كيوجعو، قول ليه يتسند عليك، واقترح تمشيو للصيدلية.",
      model: [
        "Ça va ? Tu as mal où, exactement ?",
        "Appuie-toi sur moi, on y va doucement.",
        "On va à la pharmacie, ils vont regarder ta cheville.",
        "Repose-toi, je m'occupe de tes livraisons.",
      ],
    },
    "ياسين اللي عتق آدم جوج مرات ولى هو اللي محتاج العون، وآدم رد ليه المعروف بلا ما يحسب.",
  ),
  ep(
    8,
    "La lettre et les papiers",
    "الرسالة والأوراق",
    "الرسالة الرسمية كتوصل وآدم كيخاف يقراها. لينا كتعاونو يفهمها كلمة كلمة، ومن بعد كيمشي للمصرف يفتح حساب ويتعلم يهضر على الأوراق بلا ما يتحشم.",
    "A2",
    [
      ["في درج العمارة في الصباح", [
        ["Adam", "La lettre de Mme Leroy... Je l'ouvre, mais j'ai peur de pas comprendre."],
        ["Lina", "Ouvre-la avec moi. On lit ensemble, doucement, ligne par ligne."],
      ]],
      ["في القهوة", [
        ["Lina", "Écoute : nous avons le plaisir de vous proposer un contrat."],
        ["Adam", "Un contrat ? Ça veut dire que j'ai le travail ? Vraiment ?"],
        ["Lina", "Oui Adam ! Plus d'heures, un vrai contrat. Tu as réussi !"],
      ]],
      ["في القهوة", [
        ["Karim", "Un contrat ! Mon pote devient officiel ! On fête ça ce soir !"],
        ["Adam", "Attends, je dois d'abord signer et donner mes papiers."],
      ]],
      ["في القهوة", [
        ["Lina", "Il te faut un compte en banque pour le salaire. On y va ensemble ?"],
        ["Adam", "Un compte... Je connais pas les mots de la banque, ça me stresse."],
      ]],
      ["قدام المصرف", [
        ["Adam", "Bonjour madame, je voudrais ouvrir un compte, s'il vous plaît."],
        ["Nadia", "Adam ? Décidément, on se croise partout dans ce quartier !"],
      ], {
        promptDarija: "لقيتي نادية في المصرف ونتا متوتر. شنو غادي تقول؟",
        options: [
          { fr: "Nadia ! Ça me rassure de te voir. C'est mon premier compte ici.", resultDarija: "نادية كتبتسم وكتبقى حداك حتى كتكمل، وكتخرج مرتاح.", flag: "banque-rassure" },
          { fr: "Je veux un compte, vite.", resultDarija: "الموظفة كتستغرب من الكلام القاصح وكتولي المعاملة باردة وصعيبة.", flag: "banque-brusque" },
        ],
      }],
      ["في المصرف", [
        ["Adam", "Voici mon passeport et mon contrat de travail. C'est suffisant ?"],
        ["Nadia", "Il faut aussi un justificatif de domicile, une preuve de ton adresse."],
      ]],
      ["في المصرف", [
        ["Adam", "Une preuve de mon adresse... Mme Leroy peut me faire un papier ?"],
        ["Lina", "Oui, une attestation. On va lui demander ce soir, gentiment."],
      ]],
      ["في درج العمارة", [
        ["Adam", "Madame Leroy, j'ai besoin d'un papier qui prouve que j'habite ici."],
        ["Mme Leroy", "Une attestation d'hébergement ? Bien sûr, Adam, je vous la fais."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Un contrat, un compte... Vous construisez votre vie, ici."],
        ["Adam", "Petit à petit, madame. Avec l'aide de tout le quartier."],
      ]],
      ["في المصرف في النهار الموالي", [
        ["Adam", "Voilà l'attestation, madame. Tout est complet, maintenant ?"],
        ["Nadia", "Tout est complet. Ton compte est ouvert, Adam. Félicitations !"],
      ]],
      ["في الزنقة", [
        ["Karim", "Un compte, un contrat... La prochaine étape, c'est quoi, président ?", "المزاح بهاد الطريقة كيكون بين الصحاب اللي كيعرفو بعضياتهم. مع مدير ما تمزحش في الألقاب، هضر باحترام."],
        ["Adam", "Arrête de te moquer. La prochaine étape, c'est bien travailler."],
        ["Karim", "Je me moque pas, je suis fier de toi, mon pote. Vraiment."],
      ]],
      ["في المخبزة", [
        ["Sophie", "Alors, monsieur le salarié officiel, un café pour fêter ça ?"],
        ["Adam", "Avec plaisir Sophie. Et cette fois, c'est moi qui paie."],
      ], {
        promptDarija: "صوفي بغات تحتفل معاك ونتا بغيتي تخلص عليها. شنو غادي تقول؟",
        options: [
          { fr: "Aujourd'hui, c'est pour moi. Tu m'as aidé dès le premier jour.", resultDarija: "صوفي كتتأثر وكتقول ليك بلي ما نساتش نهار المفتاح حتى هي.", flag: "sophie-reconnaissance" },
          { fr: "D'accord, merci pour le café.", resultDarija: "صوفي كتخلص عليك وكتبتسم، ولكن الفرصة باش ترد المعروف ضاعت.", flag: "sophie-occasion" },
        ],
      }],
      ["في المطعم", [
        ["Yassine", "Le patron m'a dit : Adam signe demain. Tu es des nôtres, maintenant."],
        ["Adam", "Des vôtres... Ça me touche, Yassine. Merci pour tout."],
      ]],
      ["في المطعم", [
        ["Sophie", "Demain, tu signes. Tu as lu le contrat en entier, au moins ?"],
        ["Adam", "Lina m'a aidé à tout lire. Les heures, le salaire, les jours de repos."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Lire avant de signer, c'est très important. Tu as bien fait."],
        ["Adam", "Avant, je signais sans comprendre. Maintenant, je demande, je lis."],
      ]],
      ["في القهوة في العشية", [
        ["Karim", "Et le salaire arrive quand, alors ? On fait une grande fête ?"],
        ["Adam", "D'abord le loyer, Karim. Ensuite, une petite fête, promis."],
      ]],
      ["في الغرفة ديال آدم في الليل", [
        ["Adam", "Contrat, compte, attestation, salaire. Des mots de grande personne."],
        ["Adam", "Je vais appeler ma mère. Elle va être fière, je le sais."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Allô maman ? J'ai un contrat de travail, ici. Oui, un vrai contrat."],
        ["Adam", "Je vais bien, maman. Les gens ici sont comme une famille."],
      ], {
        promptDarija: "أمك فرحانة وكتبكي من الفرحة في الهاتف. شنو غادي تقول ليها بالفرنسية باش تتدرب؟",
        options: [
          { fr: "Ne pleure pas maman, je vais bien, je te le promets.", resultDarija: "أمك كتهدن وكتدعي معاك، وكتحس بلي المسافة ولات أقصر.", flag: "maman-rassuree" },
          { fr: "Bon, je dois y aller, salut.", resultDarija: "أمك كتسكت وكتحس بلي بعدتي عليها، ونتا كتندم من بعد.", flag: "maman-triste" },
        ],
      }],
      ["قدام المطعم في الصباح الموالي", [
        ["Yassine", "Prêt à signer, champion ? Le patron t'attend."],
        ["Adam", "Prêt. Stylo en main, sourire en place. Allons-y."],
      ]],
      ["في المطعم", [
        ["Adam", "Voilà, c'est signé. Merci pour votre confiance, monsieur."],
        ["Sophie", "Bienvenue officiellement dans l'équipe, Adam !"],
        ["Adam", "Merci à vous tous. Ce contrat, c'est aussi le vôtre."],
      ]],
    ],
    [
      ["Nous avons le plaisir de vous proposer un contrat.", "عندنا الفرحة نقترحو عليك عقد خدمة.", "formal"],
      ["Un justificatif de domicile.", "ورقة كتثبت فين ساكن.", "formal"],
      ["Ouvrir un compte.", "تفتح حساب في المصرف.", "safe"],
      ["Lire avant de signer.", "قرا مزيان قبل ما توقع.", "safe"],
      ["Tu es des nôtres, maintenant.", "وليتي واحد منا دابا.", "street"],
      ["Aujourd'hui, c'est pour moi.", "اليوم الخلاص عليا أنا.", "street"],
    ],
    {
      promptDarija: "نتا في المصرف: طلب تفتح حساب، قدم الأوراق ديالك، وسول واش كلشي كامل ولا ناقصة شي ورقة.",
      model: [
        "Bonjour madame, je voudrais ouvrir un compte, s'il vous plaît.",
        "Voici mon passeport, mon contrat et mon attestation.",
        "C'est suffisant, ou il manque un papier ?",
        "Merci beaucoup pour votre aide et votre patience.",
      ],
    },
    "الرسالة اللي عطاتها ليه السيدة لوروا في آخر الحلقة اللي فاتت ولات عقد خدمة وحساب في المصرف.",
  ),
  ep(
    9,
    "La nuit à l'hôtel",
    "الليلة في الفندق",
    "آدم كياخد خدمة إضافية في الليل في فندق قريب باش يجمع شوية الفلوس. كيتعلم يهضر مع الناس في الليل، يقول لا ملي كيعيا، ويطلب الراحة بلا ما يحس بالذنب.",
    "B1",
    [
      ["في القهوة في العشية", [
        ["Karim", "Un travail de nuit en plus ? Adam, tu vas t'épuiser, là."],
        ["Adam", "C'est juste quelques nuits par mois. Je veux mettre de l'argent de côté."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Mettre de côté, c'est bien. Mais dormir, c'est aussi important."],
        ["Adam", "Je sais. Je vais essayer, et si c'est trop, j'arrête. Promis."],
      ]],
      ["في مدخل الفندق في الليل", [
        ["Sophie", "Adam ? Tu travailles ici aussi ? Je livre les viennoiseries du matin."],
        ["Adam", "Sophie, on se croise partout ! Oui, je commence les nuits ici."],
      ]],
      ["في مدخل الفندق", [
        ["Sophie", "La nuit, les clients sont différents : fatigués, parfois énervés."],
        ["Adam", "Alors je reste calme et je souris. Comme au restaurant."],
      ]],
      ["في بهو الفندق في الليل", [
        ["Adam", "Bonsoir madame, bienvenue. Vous avez une réservation ?"],
        ["Nadia", "Adam ! Même la nuit, tu es là. C'est pour ma sœur, elle arrive demain."],
      ], {
        promptDarija: "نادية جات في الليل تسول على حجز أختها. شنو غادي تدير؟",
        options: [
          { fr: "Je vérifie tout de suite, Nadia. Donne-moi son nom, je regarde.", resultDarija: "نادية كترتاح وكتقول بلي أختها غادي تكون في أيد أمينة معاك.", flag: "hotel-service" },
          { fr: "Reviens demain, là je suis occupé.", resultDarija: "نادية كتخرج مقلقة وكتحس بلي الخدمة بدلاتك شوية.", flag: "hotel-froid" },
        ],
      }],
      ["في بهو الفندق", [
        ["Adam", "La chambre est réservée, tout est en ordre pour demain."],
        ["Nadia", "Merci Adam. Tu parles comme un vrai professionnel, maintenant."],
      ]],
      ["في ممر الفندق في الليل", [
        ["Yassine", "Je livre un colis pour un client. Tu tiens le coup, la nuit ?"],
        ["Adam", "Je tiens, mais à trois heures du matin, les yeux piquent."],
      ]],
      ["في ممر الفندق", [
        ["Yassine", "Bois de l'eau, marche un peu. Et pense au salaire, ça aide."],
        ["Adam", "Le salaire aide, oui. Mais le sommeil, ça ne s'achète pas."],
      ]],
      ["في بهو الفندق قبل الفجر", [
        ["Adam", "Bonjour monsieur, le petit déjeuner commence à six heures."],
        ["Sophie", "Tu dis bonjour à tout le monde, même épuisé. C'est ta force."],
      ]],
      ["في الزنقة في الصباح", [
        ["Karim", "Alors, cette première nuit ? Tu as l'air d'un zombie, mon pote.", "تشبيه صاحبك بهاد الشكل مزاح بين الصحاب. مع مدير ولا زبون قول غير بلي راك عيان بكلام هادئ."],
        ["Adam", "Je suis fatigué, mais fier. J'ai géré toute la nuit, seul."],
        ["Karim", "Va dormir, champion. Je te réveille pas, promis."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Adam, vous rentrez à cette heure ? Vous travaillez la nuit, maintenant ?"],
        ["Adam", "Quelques nuits par mois, madame. Je vais dormir un peu."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Je vais dire aux voisins de faire doucement le matin, pour vous."],
        ["Adam", "Merci madame, c'est très gentil. Le bruit du matin, c'est dur après une nuit."],
      ], {
        promptDarija: "السيدة لوروا عرضات تعاونك مع الجيران على الضجيج. شنو غادي تجاوب؟",
        options: [
          { fr: "Merci madame, ça m'aiderait beaucoup à me reposer.", resultDarija: "السيدة لوروا كتهضر مع الجيران والصباح كيولي هادئ شوية.", flag: "repos-aide" },
          { fr: "Non, ce n'est pas la peine, je me débrouille.", resultDarija: "الضجيج كيبقى ونتا كتفيق عيان كل مرة من بعد خدمة الليل.", flag: "repos-refus" },
        ],
      }],
      ["في الغرفة ديال آدم في النهار", [
        ["Adam", "Dormir le jour, c'est bizarre. Le corps comprend pas."],
        ["Adam", "Mais l'argent de côté grandit. Un jour, je ferai venir ma mère en visite."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Tu as un projet avec cet argent, alors ? Raconte."],
        ["Adam", "Faire venir ma mère, lui montrer le quartier, les amis, ma vie ici."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "C'est un beau projet. Elle va voir tout ce que tu as construit."],
        ["Adam", "Elle va voir que son fils va bien. C'est ça, le plus important."],
      ]],
      ["في مدخل الفندق في ليلة أخرى", [
        ["Sophie", "Encore une nuit ? Tu as l'air moins fatigué que la première fois."],
        ["Adam", "Je m'organise mieux : sieste avant, repas léger, eau toute la nuit."],
      ]],
      ["في بهو الفندق في الليل", [
        ["Adam", "Bonsoir, je peux vous aider ? La réception est ouverte toute la nuit."],
        ["Nadia", "Ma sœur est arrivée, elle dit que tu as été parfait avec elle."],
      ]],
      ["في بهو الفندق", [
        ["Adam", "Ta sœur est gentille comme toi, Nadia. Ça fait plaisir."],
        ["Nadia", "Tu sais, au marché, le premier jour, tu cherchais tes mots. Regarde-toi."],
      ], {
        promptDarija: "نادية كتفكرك بالنهار الأول في السوق. شنو غادي تقول ليها؟",
        options: [
          { fr: "Je m'en souviens. Tu m'avais fait un prix, et donné confiance.", resultDarija: "نادية كتتأثر وكتقول بلي الحومة ربحات واحد من أطيب الناس.", flag: "nadia-souvenir" },
          { fr: "Oui, bon, c'était il y a longtemps.", resultDarija: "نادية كتبتسم ببرود وكتكمل طريقها، واللحظة الزوينة كتضيع.", flag: "nadia-oubli" },
        ],
      }],
      ["في الزنقة في الصباح", [
        ["Karim", "Café pour le travailleur de nuit ? C'est moi qui paie, aujourd'hui."],
        ["Adam", "Merci Karim. Aujourd'hui, je dors, et demain, je vis normalement."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Mettre de côté, dormir, travailler, apprendre. Je trouve mon équilibre."],
        ["Adam", "Maman, bientôt, tu verras tout ça de tes propres yeux."],
      ]],
    ],
    [
      ["Mettre de l'argent de côté.", "تجمع الفلوس وتخليها على جنب.", "safe"],
      ["Je tiens le coup.", "باقي صابر رغم التعب.", "street"],
      ["Tout est en ordre.", "كلشي منظم وما ناقص والو.", "formal"],
      ["Je peux vous aider ?", "واش نقدر نعاونك؟", "formal"],
      ["Les yeux piquent.", "العينين كيحرقو من التعب وقلة النوم.", "street"],
      ["Trouver son équilibre.", "يلقى التوازن في حياتو.", "safe"],
    ],
    {
      promptDarija: "نتا خدام في الليل في فندق: استقبل واحد، سولو على الحجز، وقول ليه بلي تقدر تعاونو في أي وقت.",
      model: [
        "Bonsoir, bienvenue. Vous avez une réservation ?",
        "Je vérifie tout de suite, donnez-moi votre nom, s'il vous plaît.",
        "Tout est en ordre, votre chambre est prête.",
        "La réception est ouverte toute la nuit, je peux vous aider.",
      ],
    },
    "آدم اللي كان كيخاف يهضر في الهاتف ولى كيستقبل الناس في الليل بوحدو، وصوفي ونادية شاهدين على التبدال.",
  ),
  ep(
    10,
    "Le voisin qui fait du bruit",
    "الجار اللي كيدير الضجيج",
    "جار جديد كيدير الضجيج في الليل وآدم ما كيقدرش ينعس من بعد خدمة الليل. كيتعلم يهضر على المشكل بلا صراع، ويطلب الهدوء باحترام، وكريم كيتعلم منو حتى هو.",
    "B1",
    [
      ["في الغرفة ديال آدم في الليل", [
        ["Adam", "Encore la musique à minuit... Je travaille demain matin, moi."],
        ["Karim", "C'est le nouveau voisin du dessus. Il fait la fête tous les soirs."],
      ]],
      ["في درج العمارة", [
        ["Karim", "Moi, je monte et je crie. Ça va le calmer, tu vas voir."],
        ["Adam", "Non Karim, crier, ça empire tout. On parle calmement, d'abord."],
      ]],
      ["قدام باب الجار", [
        ["Adam", "Bonsoir, excusez-moi. Je suis Adam, le voisin du dessous."],
        ["Yassine", "Adam ? C'est chez mon cousin, ce soir. Il fête son nouveau travail."],
      ]],
      ["قدام باب الجار", [
        ["Adam", "Félicitations pour son travail. Mais la musique est très forte, et je me lève tôt."],
        ["Yassine", "Je lui dis de baisser. Il ne savait pas, il vient d'arriver."],
      ]],
      ["في درج العمارة", [
        ["Karim", "Tu as parlé doucement et ça a marché. Moi, j'aurais crié."],
        ["Adam", "Crier, ça ferme les portes. Parler, ça les ouvre."],
      ], {
        promptDarija: "كريم مستغرب بلي الكلام الهادئ نجح. شنو غادي تقول ليه؟",
        options: [
          { fr: "Les gens écoutent mieux quand on les respecte, Karim.", resultDarija: "كريم كيسكت وكيخمم، وغادي يجرب هاد الطريقة من بعد مع مولات دارو.", flag: "karim-apprend" },
          { fr: "Tu vois, je suis meilleur que toi.", resultDarija: "كريم كيتقلق وكيمشي، حيت حس بلي كتتفاخر عليه.", flag: "karim-vexe" },
        ],
      }],
      ["في الغرفة ديال آدم في الليلة الموالية", [
        ["Adam", "Encore du bruit... Moins fort, mais encore. Je remonte parler."],
        ["Lina", "Reste poli, mais sois clair. Le respect, ce n'est pas se taire."],
      ]],
      ["قدام باب الجار", [
        ["Adam", "Bonsoir, c'est encore Adam. Hier, ça allait mieux, merci."],
        ["Adam", "Mais ce soir, j'entends tout. Vous pouvez baisser après vingt-deux heures ?"],
      ]],
      ["قدام باب الجار", [
        ["Yassine", "Mon cousin dit pardon, il va faire attention. Il t'invite samedi."],
        ["Adam", "Samedi avec plaisir. Et moi, je l'invite à prendre un thé chez moi."],
      ]],
      ["في القهوة", [
        ["Sophie", "Tu transformes un conflit en invitation. C'est fort, Adam.", "هاد المدح القصير كيقال بين الصحاب والمعارف. مع مدير المدح كيكون بكلام أطول وأكثر احترام."],
        ["Adam", "Au début, Mme Leroy m'a accueilli. J'essaie de faire pareil."],
      ]],
      ["في القهوة", [
        ["Karim", "Bon, j'ai essayé ta méthode avec ma propriétaire. Ça a marché !"],
        ["Lina", "Karim qui parle calmement ? Le quartier change vraiment !"],
        ["Karim", "Elle a même accepté de réparer ma fenêtre. Incroyable."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Adam, le nouveau voisin m'a dit que vous étiez très correct."],
        ["Adam", "On s'est expliqués, madame. Maintenant, tout va bien."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Vous savez régler les problèmes sans bruit. C'est rare."],
        ["Adam", "J'ai appris ici, madame. Avec vous, avec les amis, avec la vie."],
      ], {
        promptDarija: "السيدة لوروا كتمدحك قدام الجيران. شنو غادي تجاوب؟",
        options: [
          { fr: "Merci madame, j'essaie de faire de mon mieux, comme vous m'avez accueilli.", resultDarija: "السيدة لوروا كتتأثر وكتقول بلي الاستقبال الزوين كيولد الخير.", flag: "leroy-emue" },
          { fr: "Oui, je suis comme ça, moi.", resultDarija: "السيدة لوروا كتبتسم ببرود، حيت الجواب بان فيه شوية التفاخر.", flag: "leroy-froide" },
        ],
      }],
      ["في السوق", [
        ["Nadia", "Alors, le voisin bruyant est devenu un ami, paraît-il ?"],
        ["Adam", "Presque. Samedi, on mange ensemble. Tu es invitée aussi, Nadia."],
      ]],
      ["في السوق", [
        ["Nadia", "Je viendrai avec des oranges. Les mêmes qu'au premier jour."],
        ["Adam", "Les oranges du premier jour... Tout a commencé avec tes tomates, Nadia."],
      ]],
      ["في المخبزة", [
        ["Sophie", "Samedi, je ramène le pain et un gâteau. On sera combien ?"],
        ["Adam", "Karim, Lina, Yassine, Nadia, Mme Leroy, le voisin, et toi. Une vraie famille."],
      ]],
      ["في المطبخ المشترك نهار السبت", [
        ["Lina", "La cuisine est petite pour tout ce monde, mais le cœur est grand."],
        ["Adam", "On pousse la table, on ajoute des chaises. Ça va le faire."],
      ]],
      ["في المطبخ المشترك", [
        ["Yassine", "Mon cousin dit merci pour l'invitation. Il apporte les boissons."],
        ["Karim", "Et moi, j'apporte ma bonne humeur, comme toujours."],
      ]],
      ["في المطبخ المشترك في العشية", [
        ["Mme Leroy", "Je n'ai jamais vu cette cuisine aussi vivante. Merci Adam."],
        ["Adam", "Merci à vous, madame. Sans votre confiance, rien de tout ça."],
      ], {
        promptDarija: "الكل مجموع في المطبخ وفرحان. شنو غادي تقول ليهم؟",
        options: [
          { fr: "Vous êtes ma famille d'ici. Merci pour tout, vraiment.", resultDarija: "الكل كيسكت لحظة من التأثر، ومن بعد كيضحكو وكيعانقوك.", flag: "famille-quartier" },
          { fr: "Bon, on mange ou quoi ? J'ai faim.", resultDarija: "الكل كيضحك وكتبدا الماكلة، ولكن اللحظة الزوينة دازت بسرعة.", flag: "repas-simple" },
        ],
      }],
      ["في الزنقة في الليل", [
        ["Karim", "Tu te souviens du premier jour ? La clé perdue, le café, tout ça."],
        ["Adam", "Je m'en souviens comme si c'était hier. Et regarde où on est."],
      ]],
      ["في الغرفة ديال آدم قبل ما ينعس", [
        ["Adam", "Un voisin, un bruit, un repas. Même les problèmes deviennent des liens."],
        ["Adam", "Demain, je parle au patron pour plus de responsabilités."],
      ]],
    ],
    [
      ["Vous pouvez baisser après vingt-deux heures ?", "واش تقدر تنقص الصوت من بعد العشرة ديال الليل؟", "formal"],
      ["Crier, ça ferme les portes.", "الصراخ كيسد البيبان وما كيحل حتى مشكل.", "safe"],
      ["On s'est expliqués.", "هضرنا وتفهمنا بيناتنا.", "safe"],
      ["Ça va le faire.", "غادي تمشي الأمور مزيان.", "street"],
      ["Le respect, ce n'est pas se taire.", "الاحترام ماشي هو تسكت على حقك.", "safe"],
      ["Vous êtes ma famille d'ici.", "نتوما عائلتي هنا.", "safe"],
    ],
    {
      promptDarija: "جارك كيدير الضجيج في الليل: قدم راسك، شرح المشكل بهدوء، وطلب منو ينقص الصوت من بعد ساعة معينة.",
      model: [
        "Bonsoir, excusez-moi, je suis Adam, le voisin du dessous.",
        "La musique est très forte et je me lève tôt pour travailler.",
        "Vous pouvez baisser après vingt-deux heures, s'il vous plaît ?",
        "Merci beaucoup, et bienvenue dans l'immeuble.",
      ],
    },
    "آدم استعمل مع الجار نفس الهدوء اللي استعمل مع السيدة لوروا نهار التسرب، وكريم تعلم منو حتى هو.",
  ),
  ep(
    11,
    "Plus de responsabilités",
    "مسؤولية أكبر",
    "المدير كيعرض على آدم مسؤولية أكبر في المطعم. آدم كيتعلم يفاوض على الساعات والأجر باحترام، وكيخمم في الفلوس اللي جمعها وفي الحلم ديالو يجيب أمو تزورو.",
    "B1",
    [
      ["في المطعم في الصباح", [
        ["Sophie", "Le patron veut te parler, Adam. Il a l'air content, cette fois."],
        ["Adam", "Content ? D'habitude, quand il veut parler, je stresse."],
      ]],
      ["في قاعة المطعم", [
        ["Adam", "Vous vouliez me voir, monsieur ? Je vous écoute."],
        ["Yassine", "Il veut que tu formes les nouveaux, Adam. Tu deviens chef de plonge !"],
      ]],
      ["في قاعة المطعم", [
        ["Adam", "Former les nouveaux ? Moi ? Je suis honoré, monsieur, vraiment."],
        ["Sophie", "Tu connais le travail, tu es patient. C'est logique, Adam."],
      ]],
      ["في المطبخ", [
        ["Adam", "Former, ça veut dire expliquer, montrer, corriger sans crier."],
        ["Yassine", "Exactement comme tu fais déjà avec tout le monde, en fait."],
      ]],
      ["في المطبخ", [
        ["Adam", "Je dois aussi parler des horaires et du salaire. Comment le dire bien ?"],
        ["Lina", "Calmement : avec plus de responsabilités, je souhaite discuter du salaire."],
      ], {
        promptDarija: "خاصك تفاوض على الأجر مع المدير. شنو هي الطريقة الصحيحة؟",
        options: [
          { fr: "Avec ces nouvelles responsabilités, je souhaite discuter de mon salaire.", resultDarija: "المدير كيحترم كلامك وكيعرض عليك زيادة، حيت هضرتي باحترافية.", flag: "nego-pro" },
          { fr: "Je veux plus d'argent, sinon je pars.", resultDarija: "المدير كيتقلق من التهديد وكتولي المفاوضة صعيبة بزاف.", flag: "nego-menace" },
        ],
      }],
      ["في قاعة المطعم", [
        ["Adam", "Je suis prêt pour ces responsabilités, monsieur. Merci pour la confiance."],
        ["Adam", "Avec ce nouveau rôle, je souhaite discuter de mes horaires et de mon salaire."],
      ]],
      ["في قاعة المطعم", [
        ["Yassine", "Il a dit oui pour l'augmentation ! Tu as bien négocié, Adam."],
        ["Adam", "J'ai parlé calmement, avec des faits. Comme pour la fuite, comme pour le voisin."],
      ]],
      ["في القهوة في العشية", [
        ["Karim", "Chef de plonge ! La prochaine étape, c'est ton propre restaurant ?", "الفرحة بصوت عالي والمزاح كيكونو مع الصحاب. قدام المدير فرح بهدوء وشكرو بكلام محترم."],
        ["Adam", "Doucement, Karim. D'abord, je fais venir ma mère. C'est mon rêve."],
      ]],
      ["في القهوة في العشية", [
        ["Lina", "Tu as mis assez de côté, avec les nuits à l'hôtel ?"],
        ["Adam", "Presque. Encore un mois, et je peux payer son voyage."],
      ]],
      ["في السوق", [
        ["Nadia", "Ta mère va venir ? Je lui préparerai les plus belles tomates."],
        ["Adam", "Elle va goûter tes tomates, Nadia, et rencontrer tout le quartier."],
      ]],
      ["في المخبزة", [
        ["Sophie", "Je ferai un gâteau spécial pour ta mère. Elle aime quoi ?"],
        ["Adam", "Elle aime le thé à la menthe et les gens gentils. Elle va t'adorer."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Votre mère vient vous voir ? Elle dormira où, Adam ?"],
        ["Adam", "Dans ma chambre, madame, et moi chez Karim, si vous êtes d'accord."],
      ], {
        promptDarija: "خاصك إذن السيدة لوروا باش أمو تنعس في غرفتك. شنو غادي تقول؟",
        options: [
          { fr: "Madame, ma mère vient me voir. Elle peut dormir dans ma chambre quelques jours ?", resultDarija: "السيدة لوروا كتوافق بفرحة وكتقول بلي بغات تتعرف على أمك.", flag: "maman-accueil" },
          { fr: "Ma mère arrive, elle dormira chez moi, c'est décidé.", resultDarija: "السيدة لوروا كتتقلق حيت ما سولتيهاش، وكتولي الموافقة صعيبة.", flag: "maman-force" },
        ],
      }],
      ["في درج العمارة", [
        ["Mme Leroy", "Bien sûr qu'elle peut venir. Une mère, ça se reçoit avec respect."],
        ["Adam", "Merci madame. Vous êtes comme une deuxième mère, pour moi, ici."],
      ]],
      ["في المطبخ ديال المطعم", [
        ["Adam", "Toi, tu es nouveau ? Je m'appelle Adam, je vais te montrer le travail."],
        ["Yassine", "Regarde-toi, tu formes les nouveaux comme on t'a formé."],
      ]],
      ["في المطبخ ديال المطعم", [
        ["Adam", "Laver, rincer, ranger, et sourire. Et si tu casses un verre, tu le dis."],
        ["Sophie", "Tu lui apprends exactement ce que tu as appris le premier jour."],
      ]],
      ["في الزنقة في العشية", [
        ["Karim", "Tu sais, Adam, tu es devenu quelqu'un dans ce quartier."],
        ["Adam", "Je suis devenu moi-même, Karim. Avec votre aide à tous."],
      ]],
      ["في القهوة", [
        ["Lina", "Et ton français ? Tu te souviens de l'appel qui te faisait peur ?"],
        ["Adam", "Maintenant, je négocie avec le patron. Le téléphone ne me fait plus peur."],
      ]],
      ["في القهوة", [
        ["Lina", "C'est ça, grandir dans une langue : oser, se tromper, recommencer."],
        ["Adam", "Et ne jamais avoir honte de demander de répéter."],
      ], {
        promptDarija: "لينا سولاتك شنو أهم حاجة تعلمتي. شنو غادي تجاوب؟",
        options: [
          { fr: "Parler calmement et demander quand je ne comprends pas.", resultDarija: "لينا كتبتسم وكتقول بلي هادي هي الخلاصة ديال الموسم كامل.", flag: "lecon-calme" },
          { fr: "Avoir toujours raison.", resultDarija: "لينا كتضحك وكتقول بلي باقي عندك ما تتعلم، وكريم كيوافقها.", flag: "lecon-orgueil" },
        ],
      }],
      ["في الغرفة ديال آدم في الليل", [
        ["Adam", "Allô maman ? Prépare tes affaires. Tu viens me voir, bientôt."],
        ["Adam", "Oui, j'ai tout organisé. Tu vas voir ma vie ici, de tes yeux."],
      ]],
      ["في الغرفة ديال آدم", [
        ["Adam", "Un contrat, des amis, un quartier, et bientôt ma mère ici."],
        ["Adam", "Le premier jour, j'avais une valise. Maintenant, j'ai une vie."],
      ]],
    ],
    [
      ["Je souhaite discuter de mon salaire.", "بغيت نهضر على الأجر ديالي.", "formal"],
      ["Former les nouveaux.", "تعلم الناس الجداد الخدمة.", "safe"],
      ["Je suis honoré.", "أنا فرحان ومشرف بهاد الثقة.", "formal"],
      ["Mettre de côté.", "تجمع وتخلي على جنب.", "safe"],
      ["Oser, se tromper, recommencer.", "تجرأ، غلط، وعاود من جديد.", "safe"],
      ["Tu es devenu quelqu'un.", "وليتي عندك بلاصتك وقيمتك.", "street"],
    ],
    {
      promptDarija: "المدير عرض عليك مسؤولية أكبر: شكرو، قول بلي راك موجود، وطلب تهضرو على الساعات والأجر باحترام.",
      model: [
        "Merci pour votre confiance, monsieur, je suis honoré.",
        "Je suis prêt pour ces nouvelles responsabilités.",
        "Je souhaite discuter de mes horaires et de mon salaire.",
        "Je formerai les nouveaux avec patience, comme on m'a formé.",
      ],
    },
    "آدم ولى كيعلم الجداد نفس الكلمات اللي تعلمها نهار التجربة الأولى، والفلوس ديال ليالي الفندق قربات تحقق الحلم.",
  ),
  ep(
    12,
    "La fête du quartier",
    "حفلة الحومة",
    "الحومة كاملة كتحتفل وأم آدم كتوصل تشوف حياة ولدها. وفي نفس النهار، شاب جديد كيوصل بشنطة وحدة وفرنسية قليلة، وآدم كيلقى راسو في بلاصة كريم نهار الأول.",
    "B1",
    [
      ["في محطة القطار في الصباح", [
        ["Adam", "Maman ! Par ici ! Je suis là, maman !"],
        ["Lina", "Elle a le même sourire que toi, Adam. C'est fou."],
      ]],
      ["في محطة القطار", [
        ["Adam", "Maman, voici Lina, elle m'a appris à parler au téléphone sans peur."],
        ["Lina", "Bienvenue madame. Votre fils est devenu un pilier du quartier."],
      ]],
      ["في الزنقة قدام العمارة", [
        ["Karim", "Madame, moi c'est Karim, le premier ami de votre fils ici."],
        ["Adam", "Karim m'a offert un café le premier jour. Je n'oublierai jamais."],
      ]],
      ["في درج العمارة", [
        ["Mme Leroy", "Bienvenue madame. Votre fils est un garçon sérieux et respectueux."],
        ["Adam", "Mme Leroy m'a fait confiance dès le début, maman."],
      ]],
      ["في السوق", [
        ["Nadia", "Madame, goûtez mes tomates. Votre fils les adore depuis le premier jour."],
        ["Adam", "Nadia m'avait fait un prix quand je n'avais presque rien."],
      ], {
        promptDarija: "أمك كتشوف الصحاب ديالك كاملين. شنو غادي تقول ليها قدامهم؟",
        options: [
          { fr: "Maman, ces gens sont ma famille d'ici. Ils m'ont tout appris.", resultDarija: "أمك كتبكي من الفرحة والكل كيعانقها، وكتحس بلي ولدها في أمان.", flag: "maman-famille" },
          { fr: "Bon, on continue la visite, on est pressés.", resultDarija: "أمك كتبتسم ولكن كتحس بلي ضيعتي لحظة مهمة مع الناس اللي عاونوك.", flag: "maman-presse" },
        ],
      }],
      ["في المخبزة", [
        ["Sophie", "Madame, le gâteau spécial est prêt. Et Adam, ta clé rouge, je m'en souviens !"],
        ["Adam", "La clé perdue le premier jour... Maman, c'est une longue histoire."],
      ]],
      ["في المطعم", [
        ["Yassine", "Madame, votre fils forme les nouveaux, maintenant. C'est un chef !"],
        ["Adam", "Yassine m'a trouvé ce travail, maman. Et je l'ai aidé quand il s'est fait mal."],
      ]],
      ["في القهوة في العشية", [
        ["Karim", "Ce soir, c'est la fête du quartier. Tout le monde sera là."],
        ["Lina", "Musique, nourriture, voisins. La plus belle soirée de l'année."],
      ]],
      ["في زنقة الحومة في العشية", [
        ["Sophie", "Adam, aide-moi avec les tables. La fête commence bientôt."],
        ["Adam", "J'arrive Sophie. Maman, assieds-toi, je m'occupe de tout."],
      ]],
      ["في زنقة الحومة", [
        ["Nadia", "Regarde ce jeune là-bas, avec sa valise. Il a l'air perdu."],
        ["Adam", "Il me ressemble, le premier jour. Je vais lui parler."],
      ]],
      ["في زنقة الحومة", [
        ["Adam", "Salut ! T'es nouveau dans le quartier, toi, non ?", "الهضرة بهاد القرب كتكون مع شاب في عمرك في الزنقة. مع واحد كبير ولا مدير بدا بالسلام المحترم والكلام الكامل."],
        ["Karim", "Adam... C'est exactement ce que je t'ai dit le premier jour !"],
      ]],
      ["في زنقة الحومة", [
        ["Adam", "Je sais. Assieds-toi, je t'offre un café. Moi c'est Adam."],
        ["Lina", "La boucle est bouclée. L'élève est devenu celui qui accueille."],
      ], {
        promptDarija: "الشاب الجديد خايف وكيهضر بشوية. شنو غادي تقول ليه؟",
        options: [
          { fr: "T'inquiète, ici tout le monde se connaît. Tu vas vite apprendre.", resultDarija: "الشاب كيبتسم وكيهدن، وكريم كيضحك حيت سمع كلماتو من فمك.", flag: "accueil-nouveau" },
          { fr: "Bon courage, débrouille-toi.", resultDarija: "الشاب كيبقى واقف بوحدو ونتا كتحس بلي ما درتيش كيفما تدار معاك.", flag: "nouveau-seul" },
        ],
      }],
      ["في زنقة الحومة في الليل", [
        ["Mme Leroy", "Adam, vous accueillez les nouveaux comme je vous ai accueilli."],
        ["Adam", "C'est la règle du quartier, madame. On rend ce qu'on a reçu."],
      ]],
      ["في زنقة الحومة في الليل", [
        ["Yassine", "À la santé d'Adam, de sa mère, et du nouveau !"],
        ["Sophie", "Et à la clé rouge, qui a tout commencé !"],
      ]],
      ["في زنقة الحومة في الليل", [
        ["Adam", "Maman, tu vois ? Je vais bien. J'ai une vie, ici, et des gens qui m'aiment."],
        ["Lina", "Elle le voit, Adam. Ça se lit dans ses yeux."],
      ]],
      ["في القهوة في آخر الليل", [
        ["Karim", "Alors, professeur Adam, première leçon pour le nouveau, demain ?"],
        ["Adam", "Demain, je lui montre le café, le marché, et la boulangerie. Comme toi."],
      ]],
      ["في القهوة في آخر الليل", [
        ["Nadia", "Et je lui ferai un prix sur les tomates, comme pour toi."],
        ["Adam", "Et Sophie gardera sa clé s'il la perd. C'est la tradition, maintenant."],
      ]],
      ["في درج العمارة في الليل", [
        ["Mme Leroy", "Bonne nuit à tous. Cette fête, je m'en souviendrai longtemps."],
        ["Adam", "Bonne nuit madame. Merci pour tout, depuis le premier jour."],
      ], {
        promptDarija: "الحفلة سالات ونتا مع أمك والصحاب. شنو هي آخر كلمة غادي تقولها؟",
        options: [
          { fr: "Merci à vous tous. Ici, je suis chez moi, et vous êtes ma famille.", resultDarija: "الكل كيسكت من التأثر ومن بعد كيضحكو، وأمك كتعانقك بقوة.", flag: "fin-famille" },
          { fr: "Bon, je suis crevé, je vais dormir.", resultDarija: "الكل كيضحك وكتمشي تنعس، ولكن كلمة الشكر بقات ما تقالتش.", flag: "fin-fatigue" },
        ],
      }],
      ["في الغرفة ديال آدم في الليل", [
        ["Adam", "Maman dort dans ma chambre. Moi, je dors chez Karim, comme prévu."],
        ["Adam", "Le premier jour, j'avais peur de parler. Maintenant, j'accueille les autres."],
      ]],
      ["في زنقة الحومة في الصباح الموالي", [
        ["Adam", "Bonjour ! Bien dormi ? Allez, je te montre le quartier, on commence par le café."],
        ["Karim", "C'est parti pour une nouvelle histoire, mon pote."],
        ["Adam", "Une nouvelle histoire, dans la même rue. C'est ça, la vie ici."],
      ]],
    ],
    [
      ["T'es nouveau dans le quartier, toi, non ?", "نتا جديد في الحومة، ياك؟", "street"],
      ["On rend ce qu'on a reçu.", "كنردو الخير اللي وصلنا.", "safe"],
      ["La boucle est bouclée.", "القصة كملات ورجعات لبدايتها.", "safe"],
      ["Vous êtes ma famille d'ici.", "نتوما عائلتي هنا.", "safe"],
      ["Je suis chez moi, ici.", "أنا في داري هنا.", "safe"],
      ["C'est parti pour une nouvelle histoire.", "بدات قصة جديدة.", "street"],
    ],
    {
      promptDarija: "شاب جديد وصل للحومة وخايف: استقبلو، طمنو، عرض عليه قهوة، وقول ليه بلي غادي تعاونو يتعرف على الحومة.",
      model: [
        "Salut ! T'es nouveau dans le quartier, toi, non ?",
        "Moi c'est Adam, j'habite juste en face. Assieds-toi.",
        "T'inquiète, ici tout le monde se connaît, tu vas vite apprendre.",
        "Demain, je te montre le café, le marché et la boulangerie.",
      ],
    },
    "آدم قال للشاب الجديد نفس الكلمات اللي قالها ليه كريم نهار الأول، والمفتاح الحمراء ولات أسطورة الحومة.",
  ),
];

export const streetSeasonEpisodes = streetSeason;
