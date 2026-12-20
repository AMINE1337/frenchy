export interface ThreeTense {
  id: string;
  present: string;
  passeCompose: string;
  futurSimple: string;
  /** imparfait: background/habit in the past (4th core tense) */
  imparfait: string;
  darija: string;
  english: string;
}

export interface Mission {
  id: string;
  emoji: string;
  titleDarija: string;
  titleEn: string;
  detailDarija: string;
  detailEn: string;
  xp: number;
}

export interface PlacementQuestion {
  q: string;
  options: string[];
  answer: number;
  level: 1 | 2 | 3 | 4 | 5;
}

export interface DelfQuestion {
  q: string;
  options: string[];
  answer: number;
  whyDarija: string;
  whyEn: string;
}

export interface DelfMock {
  titleFr: string;
  readingText: string;
  readingQuestions: DelfQuestion[];
  writingPromptDarija: string;
  writingPromptEn: string;
  writingChecklistDarija: string[];
  writingChecklistEn: string[];
  modelAnswer: string;
}

export interface ShadowingSentence {
  id: string;
  chunks: string[];
  full: string;
  darija: string;
  english: string;
  focusDarija: string;
  focusEn: string;
}

/** Same sentence in 4 core tenses: imparfait / passé composé / présent / futur simple. */
export const threeTenses: ThreeTense[] = [
  { id: "tt-aller-travail", present: "Je vais au travail en métro.", passeCompose: "Je suis allé au travail en métro.", futurSimple: "J'irai au travail en métro.", imparfait: "Avant, chaque jour, j'allais au travail en métro.", darija: "Kanmchi l lkhedma b métro.", english: "I go to work by metro." },
  { id: "tt-venir-paris", present: "Lina vient à Paris ce week-end.", passeCompose: "Lina est venue à Paris ce week-end.", futurSimple: "Lina viendra à Paris ce week-end.", imparfait: "Avant, Lina venait à Paris chaque week-end.", darija: "Lina katji l Paris had week-end.", english: "Lina comes to Paris this weekend." },
  { id: "tt-se-lever", present: "Je me lève à six heures.", passeCompose: "Je me suis levé à six heures.", futurSimple: "Je me lèverai à six heures.", imparfait: "Avant, je me levais à six heures.", darija: "Kanfi9 f ssta.", english: "I get up at six o'clock." },
  { id: "tt-se-coucher", present: "Je me couche à vingt-trois heures.", passeCompose: "Je me suis couché à vingt-trois heures.", futurSimple: "Je me coucherai à vingt-trois heures.", imparfait: "Avant, je me couchais à vingt-trois heures.", darija: "Kanne3s f hdach dyal lil.", english: "I go to bed at eleven p.m." },
  { id: "tt-manger", present: "Je mange un croissant le matin.", passeCompose: "J'ai mangé un croissant le matin.", futurSimple: "Je mangerai un croissant le matin.", imparfait: "Avant, je mangeais un croissant le matin.", darija: "Kanakol croissant f sbah.", english: "I eat a croissant in the morning." },
  { id: "tt-boire", present: "Elle boit un café sans sucre.", passeCompose: "Elle a bu un café sans sucre.", futurSimple: "Elle boira un café sans sucre.", imparfait: "Avant, elle buvait un café sans sucre.", darija: "Katshreb 9ahwa bla sokkar.", english: "She drinks a coffee without sugar." },
  { id: "tt-travailler", present: "Je travaille dans un restaurant.", passeCompose: "J'ai travaillé dans un restaurant.", futurSimple: "Je travaillerai dans un restaurant.", imparfait: "Avant, je travaillais dans un restaurant.", darija: "Kankhdem f restaurant.", english: "I work in a restaurant." },
  { id: "tt-acheter", present: "J'achète des légumes au marché.", passeCompose: "J'ai acheté des légumes au marché.", futurSimple: "J'achèterai des légumes au marché.", imparfait: "Avant, j'achetais des légumes au marché.", darija: "Kanchri khodra mn souk.", english: "I buy vegetables at the market." },
  { id: "tt-prendre-bus", present: "Nous prenons le bus à huit heures.", passeCompose: "Nous avons pris le bus à huit heures.", futurSimple: "Nous prendrons le bus à huit heures.", imparfait: "Avant, nous prenions le bus à huit heures.", darija: "Kanakhdou bus f tmenya.", english: "We take the bus at eight o'clock." },
  { id: "tt-faire-sport", present: "Je fais du sport le dimanche.", passeCompose: "J'ai fait du sport le dimanche.", futurSimple: "Je ferai du sport le dimanche.", imparfait: "Avant, je faisais du sport le dimanche.", darija: "Kandir sport nhar lhad.", english: "I do sport on Sundays." },
  { id: "tt-voir-amis", present: "Je vois mes amis le samedi.", passeCompose: "J'ai vu mes amis le samedi.", futurSimple: "Je verrai mes amis le samedi.", imparfait: "Avant, je voyais mes amis le samedi.", darija: "Kanchouf shabhi nhar sebt.", english: "I see my friends on Saturdays." },
  { id: "tt-appeler-mere", present: "J'appelle ma mère le soir.", passeCompose: "J'ai appelé ma mère le soir.", futurSimple: "J'appellerai ma mère le soir.", imparfait: "Avant, j'appelais ma mère le soir.", darija: "Kan3eyyet l mmi f l3chiya.", english: "I call my mother in the evening." },
  { id: "tt-ecrire", present: "Tu écris un message à Lina.", passeCompose: "Tu as écrit un message à Lina.", futurSimple: "Tu écriras un message à Lina.", imparfait: "Avant, tu écrivais un message à Lina.", darija: "Kat kteb message l Lina.", english: "You write a message to Lina." },
  { id: "tt-lire", present: "Je lis un livre en français.", passeCompose: "J'ai lu un livre en français.", futurSimple: "Je lirai un livre en français.", imparfait: "Avant, je lisais un livre en français.", darija: "Kan9ra kitab b lfrancais.", english: "I read a book in French." },
  { id: "tt-partir", present: "Le train part à neuf heures.", passeCompose: "Le train est parti à neuf heures.", futurSimple: "Le train partira à neuf heures.", imparfait: "Avant, le train partait à neuf heures.", darija: "Train kaymchi f ts3oud.", english: "The train leaves at nine o'clock." },
  { id: "tt-arriver", present: "J'arrive à la maison à dix-huit heures.", passeCompose: "Je suis arrivé à la maison à dix-huit heures.", futurSimple: "J'arriverai à la maison à dix-huit heures.", imparfait: "Avant, j'arrivais à la maison à dix-huit heures.", darija: "Kanwassel l dar f ssta dyal l3chiya.", english: "I arrive home at six p.m." },
  { id: "tt-rester", present: "Elle reste à la maison aujourd'hui.", passeCompose: "Elle est restée à la maison aujourd'hui.", futurSimple: "Elle restera à la maison aujourd'hui.", imparfait: "Avant, elle restait à la maison.", darija: "Katb9a f dar lyoum.", english: "She stays at home today." },
  { id: "tt-sortir", present: "Nous sortons avec des amis.", passeCompose: "Nous sommes sortis avec des amis.", futurSimple: "Nous sortirons avec des amis.", imparfait: "Avant, nous sortions avec des amis.", darija: "Kankherjou m3a ashab.", english: "We go out with friends." },
  { id: "tt-rentrer", present: "Je rentre chez moi à pied.", passeCompose: "Je suis rentré chez moi à pied.", futurSimple: "Je rentrerai chez moi à pied.", imparfait: "Avant, je rentrais chez moi à pied.", darija: "Kanrje3 l dari 3la rejliya.", english: "I go home on foot." },
  { id: "tt-dormir", present: "Je dors huit heures par nuit.", passeCompose: "J'ai dormi huit heures par nuit.", futurSimple: "Je dormirai huit heures par nuit.", imparfait: "Avant, je dormais huit heures par nuit.", darija: "Kanne3s tmenya sway3 f lil.", english: "I sleep eight hours a night." },
  { id: "tt-apprendre", present: "J'apprends le français tous les jours.", passeCompose: "J'ai appris le français tous les jours.", futurSimple: "J'apprendrai le français tous les jours.", imparfait: "Avant, j'apprenais le français tous les jours.", darija: "Kant3ellem lfrancais kol nhar.", english: "I learn French every day." },
  { id: "tt-parler", present: "Elle parle avec le voisin.", passeCompose: "Elle a parlé avec le voisin.", futurSimple: "Elle parlera avec le voisin.", imparfait: "Avant, elle parlait avec le voisin.", darija: "Katheder m3a jjar.", english: "She talks with the neighbour." },
  { id: "tt-aider", present: "J'aide mon voisin avec ses sacs.", passeCompose: "J'ai aidé mon voisin avec ses sacs.", futurSimple: "J'aiderai mon voisin avec ses sacs.", imparfait: "Avant, j'aidais mon voisin avec ses sacs.", darija: "Kan3awen jjari b sacs dyalo.", english: "I help my neighbour with his bags." },
  { id: "tt-chercher", present: "Je cherche un appartement à Paris.", passeCompose: "J'ai cherché un appartement à Paris.", futurSimple: "Je chercherai un appartement à Paris.", imparfait: "Avant, je cherchais un appartement à Paris.", darija: "Kan9elleb 3la appartement f Paris.", english: "I look for a flat in Paris." },
  { id: "tt-payer", present: "Je paie le loyer le premier du mois.", passeCompose: "J'ai payé le loyer le premier du mois.", futurSimple: "Je paierai le loyer le premier du mois.", imparfait: "Avant, je payais le loyer le premier du mois.", darija: "Kankhelles loyer f awel chhar.", english: "I pay the rent on the first of the month." },
  { id: "tt-envoyer", present: "J'envoie mon CV à l'agence.", passeCompose: "J'ai envoyé mon CV à l'agence.", futurSimple: "J'enverrai mon CV à l'agence.", imparfait: "Avant, j'envoyais mon CV à l'agence.", darija: "Kansifet CV dyali l agence.", english: "I send my CV to the agency." },
  { id: "tt-preparer", present: "Nous préparons le dîner ensemble.", passeCompose: "Nous avons préparé le dîner ensemble.", futurSimple: "Nous préparerons le dîner ensemble.", imparfait: "Avant, nous préparions le dîner ensemble.", darija: "Kanwejdo l3cha bjuj.", english: "We prepare dinner together." },
  { id: "tt-se-doucher", present: "Je me douche après le travail.", passeCompose: "Je me suis douché après le travail.", futurSimple: "Je me doucherai après le travail.", imparfait: "Avant, je me douchais après le travail.", darija: "Kandouche mora lkhedma.", english: "I shower after work." },
  { id: "tt-shabiller", present: "Elle s'habille vite le matin.", passeCompose: "Elle s'est habillée vite le matin.", futurSimple: "Elle s'habillera vite le matin.", imparfait: "Avant, elle s'habillait vite le matin.", darija: "Katlebes b zerba f sbah.", english: "She gets dressed quickly in the morning." },
  { id: "tt-se-promener", present: "Je me promène près de la Seine.", passeCompose: "Je me suis promené près de la Seine.", futurSimple: "Je me promènerai près de la Seine.", imparfait: "Avant, je me promenais près de la Seine.", darija: "Kantmecha 9rib mn Seine.", english: "I walk near the Seine." },
  { id: "tt-visiter", present: "Nous visitons un musée dimanche.", passeCompose: "Nous avons visité un musée dimanche.", futurSimple: "Nous visiterons un musée dimanche.", imparfait: "Avant, nous visitions un musée le dimanche.", darija: "Kanzourou musée nhar lhad.", english: "We visit a museum on Sunday." },
  { id: "tt-rencontrer", present: "Je rencontre de nouvelles personnes au cours.", passeCompose: "J'ai rencontré de nouvelles personnes au cours.", futurSimple: "Je rencontrerai de nouvelles personnes au cours.", imparfait: "Avant, je rencontrais de nouvelles personnes au cours.", darija: "Kantla9a nass jdad f l cours.", english: "I meet new people at class." },
  { id: "tt-oublier", present: "Tu oublies souvent tes clés.", passeCompose: "Tu as oublié souvent tes clés.", futurSimple: "Tu oublieras souvent tes clés.", imparfait: "Avant, tu oubliais souvent tes clés.", darija: "Katnsa swaritek bezzaf dyal marrat.", english: "You often forget your keys." },
  { id: "tt-commencer", present: "Je commence le travail à sept heures.", passeCompose: "J'ai commencé le travail à sept heures.", futurSimple: "Je commencerai le travail à sept heures.", imparfait: "Avant, je commençais le travail à sept heures.", darija: "Kanbda lkhedma f seb3a.", english: "I start work at seven o'clock." },
  { id: "tt-finir", present: "Elle finit son travail à dix-sept heures.", passeCompose: "Elle a fini son travail à dix-sept heures.", futurSimple: "Elle finira son travail à dix-sept heures.", imparfait: "Avant, elle finissait son travail à dix-sept heures.", darija: "Katsali khedmetha f khamsa dyal l3chiya.", english: "She finishes her work at five p.m." },
  { id: "tt-etre-content", present: "Je suis content de ma journée.", passeCompose: "J'ai été content de ma journée.", futurSimple: "Je serai content de ma journée.", imparfait: "Quand j'étais petit, j'étais content de ma journée.", darija: "Ana ferhan b nhari.", english: "I am happy with my day." },
  { id: "tt-avoir-rdv", present: "Nous avons un rendez-vous cette semaine.", passeCompose: "Nous avons eu un rendez-vous cette semaine.", futurSimple: "Nous aurons un rendez-vous cette semaine.", imparfait: "Avant, nous avions un rendez-vous chaque semaine.", darija: "3ndna rendez-vous had simana.", english: "We have an appointment this week." },
  { id: "tt-monter", present: "Je monte dans le train à la gare.", passeCompose: "Je suis monté dans le train à la gare.", futurSimple: "Je monterai dans le train à la gare.", imparfait: "Avant, je montais dans le train à la gare.", darija: "Kantla3 f train f la gare.", english: "I get on the train at the station." },
  { id: "tt-descendre", present: "Elle descend à la station suivante.", passeCompose: "Elle est descendue à la station suivante.", futurSimple: "Elle descendra à la station suivante.", imparfait: "Avant, elle descendait à la station suivante.", darija: "Katnzel f station jaya.", english: "She gets off at the next station." },
  { id: "tt-se-reposer", present: "Je me repose après le déjeuner.", passeCompose: "Je me suis reposé après le déjeuner.", futurSimple: "Je me reposerai après le déjeuner.", imparfait: "Avant, je me reposais après le déjeuner.", darija: "Kanrta7 mora lgheda.", english: "I rest after lunch." },
];

export const missions: Mission[] = [
  { id: "mission-serie", emoji: "📺", titleDarija: "Serie b sous-titres français 10 d9aye9", titleEn: "Series with French subtitles, 10 minutes", detailDarija: "Tferrej f serie wla film b sous-titres français 10 d9aye9. Kteb 3 kelmat jdad w phrases dyalhom.", detailEn: "Watch a series or film with French subtitles for 10 minutes. Write down 3 new words with their phrases.", xp: 20 },
  { id: "mission-passe-compose", emoji: "✍️", titleDarija: "Kteb 3 phrases b passé composé", titleEn: "Write 3 sentences in passé composé", detailDarija: "Kteb chnou derti lbare7 f 3 phrases : \"Hier, j'ai...\" w \"Je suis allé...\".", detailEn: "Write what you did yesterday in 3 sentences: \"Hier, j'ai...\" and \"Je suis allé...\".", xp: 15 },
  { id: "mission-parler-seul", emoji: "🗣️", titleDarija: "Hder bo7dek 2 d9aye9 3la week-end", titleEn: "Talk alone for 2 minutes about your weekend", detailDarija: "Hder b sout 3ali bo7dek 2 d9aye9 : chnou derti w chnou ghadi tdir. Ma tkhafch mn les erreurs !", detailEn: "Speak out loud alone for 2 minutes: what you did and what you will do. Don't fear mistakes!", xp: 20 },
  { id: "mission-panneaux", emoji: "🪧", titleDarija: "9ra les panneaux f zen9a", titleEn: "Read the signs in the street", detailDarija: "Mli tkoun berra, 9ra 5 panneaux wla affiches b lfrancais w 7awel tfhemhom. Kteb kelma wa7da jdida.", detailEn: "When you're out, read 5 signs or posters in French and try to understand them. Write down one new word.", xp: 15 },
  { id: "mission-etiquettes", emoji: "🏷️", titleDarija: "Lsa9 étiquettes 3la les objets f dar", titleEn: "Label objects at home", detailDarija: "Kteb smiyat 10 objets f dar (la porte, la fenêtre...) 3la papiers sghar w lsa9hom 3lihom.", detailEn: "Write the names of 10 objects at home (la porte, la fenêtre...) on small papers and stick them on.", xp: 25 },
  { id: "mission-commander", emoji: "☕", titleDarija: "Commandi b lfrancais", titleEn: "Order in French", detailDarija: "Commandi café wla sandwich b lfrancais kamel : bonjour, je voudrais..., merci, au revoir.", detailEn: "Order a coffee or sandwich entirely in French: bonjour, je voudrais..., merci, au revoir.", xp: 20 },
  { id: "mission-ecouter-rue", emoji: "👂", titleDarija: "Sme3 nass f café wla métro 5 d9aye9", titleEn: "Listen to people in a café or metro, 5 minutes", detailDarija: "Gles f café wla métro w sme3 les conversations. Achmen kelmat sme3ti bezzaf ? Ktebhom.", detailEn: "Sit in a café or metro and listen to conversations. Which words did you hear a lot? Write them down.", xp: 15 },
  { id: "mission-message", emoji: "💬", titleDarija: "Sifet message b lfrancais l sahbek", titleEn: "Send a message in French to a friend", detailDarija: "Kteb message sghir b lfrancais l Lina wla sahbek : salut, ça va, on se voit quand ?", detailEn: "Write a short message in French to Lina or a friend: salut, ça va, on se voit quand?", xp: 15 },
  { id: "mission-quatre-temps", emoji: "⏳", titleDarija: "Technique des quatre temps : 5 phrases", titleEn: "Four-tenses technique: 5 sentences", detailDarija: "Khod 5 phrases mn nharek w goulhom b imparfait, passé composé, présent w futur simple b sout 3ali.", detailEn: "Take 5 sentences from your day and say them in imparfait, passé composé, present and futur simple out loud.", xp: 20 },
  { id: "mission-lire-article", emoji: "📰", titleDarija: "9ra article sghir wla menu", titleEn: "Read a short article or a menu", detailDarija: "9ra menu dyal restaurant wla article sghir. Fhem l fikra l3amma, machi kol kelma.", detailEn: "Read a restaurant menu or a short article. Understand the general idea, not every word.", xp: 15 },
  { id: "mission-demander-chemin", emoji: "🧭", titleDarija: "Sewel 3la tri9 b lfrancais", titleEn: "Ask for directions in French", detailDarija: "Sewel chi wa7ed : \"Excusez-moi, la gare, c'est où ?\" Hata ila 3arf tri9, l hadaf howa tehder.", detailEn: "Ask someone: \"Excusez-moi, la gare, c'est où?\" Even if you know the way, the goal is to speak.", xp: 20 },
  { id: "mission-shadowing", emoji: "🔁", titleDarija: "Shadowing : 5 phrases b sout 3ali", titleEn: "Shadowing: 5 sentences out loud", detailDarija: "9ra 5 phrases dyal shadowing chunk b chunk, men be3d kamlin, b sout 3ali w b rythme.", detailEn: "Read 5 shadowing sentences chunk by chunk, then whole, out loud and with rhythm.", xp: 15 },
  { id: "mission-journal", emoji: "📓", titleDarija: "Journal sghir : 4 phrases 3la nharek", titleEn: "Mini journal: 4 sentences about your day", detailDarija: "Kteb 4 phrases 3la nharek b passé composé w imparfait : \"Il faisait beau, je suis allé...\".", detailEn: "Write 4 sentences about your day with passé composé and imparfait: \"Il faisait beau, je suis allé...\".", xp: 20 },
  { id: "mission-marche", emoji: "🍅", titleDarija: "Hder m3a vendeur f souk", titleEn: "Talk with a seller at the market", detailDarija: "Chri chi 7aja f souk w hder m3a vendeur : c'est combien, je voudrais..., merci beaucoup.", detailEn: "Buy something at the market and talk with the seller: c'est combien, je voudrais..., merci beaucoup.", xp: 20 },
  { id: "mission-chanson", emoji: "🎵", titleDarija: "Sme3 chanson française w 9ra les paroles", titleEn: "Listen to a French song and read the lyrics", detailDarija: "Khtar chanson sahla, sme3ha w tbe3 les paroles b 3inik. Ghenni refrain m3aha !", detailEn: "Pick an easy song, listen and follow the lyrics with your eyes. Sing the chorus along!", xp: 15 },
  { id: "mission-reviser", emoji: "🔂", titleDarija: "Raje3 20 kelma 9bel n3as", titleEn: "Review 20 words before bed", detailDarija: "9bel ma tne3s, raje3 20 kelma mn flashcards. L cerveau kay7fed mzyan f lil.", detailEn: "Before sleeping, review 20 words from flashcards. The brain memorises well at night.", xp: 10 },
];

export const placementQuestions: PlacementQuestion[] = [
  { q: "Comment tu ___ ? — Je m'appelle Adam.", options: ["t'appelles", "appelle", "suis"], answer: 0, level: 1 },
  { q: "Je ___ du Maroc.", options: ["viens", "vient", "venir"], answer: 0, level: 1 },
  { q: "« Une baguette » : baguette est...", options: ["masculin", "féminin", "pluriel"], answer: 1, level: 1 },
  { q: "Au café, tu dis poliment :", options: ["Donne-moi un café.", "Je voudrais un café, s'il vous plaît.", "Café vite !"], answer: 1, level: 1 },
  { q: "Les nombres : 7, 8, 9 = ...", options: ["sept, huit, neuf", "six, sept, huit", "sept, neuf, dix"], answer: 0, level: 1 },
  { q: "Hier, je ___ au marché.", options: ["vais", "suis allé", "irai"], answer: 1, level: 2 },
  { q: "Elle ___ travaillé dans un hôtel.", options: ["est", "a", "suis"], answer: 1, level: 2 },
  { q: "Demain, nous ___ à la gare.", options: ["allons aller", "sommes allés", "aller hier"], answer: 0, level: 2 },
  { q: "« Vous pouvez répéter plus lentement ? » veut dire :", options: ["Parlez plus vite", "Répétez doucement, s'il vous plaît", "Au revoir"], answer: 1, level: 2 },
  { q: "Je me lève ___ six heures.", options: ["à", "dans le", "chez"], answer: 0, level: 2 },
  { q: "Quand j'étais petit, je ___ au football tous les jours.", options: ["jouais", "ai joué demain", "jouerai hier"], answer: 0, level: 3 },
  { q: "« T'as vu Lina ? » en français clair :", options: ["Tu as vu Lina ?", "Tu es Lina ?", "T'as = merci"], answer: 0, level: 3 },
  { q: "L'année prochaine, je ___ un meilleur travail.", options: ["trouverai", "trouvais hier", "suis trouvé"], answer: 0, level: 3 },
  { q: "Au téléphone, pour prendre rendez-vous :", options: ["Salut, rendez-vous vite !", "Bonjour Madame, je voudrais prendre rendez-vous.", "Tu rendez-vous ?"], answer: 1, level: 3 },
  { q: "Il pleuvait quand je ___ de la maison.", options: ["suis sorti", "sortirai demain", "sors hier"], answer: 0, level: 3 },
  { q: "Quand j'étais enfant, je ___ au football tous les jours.", options: ["jouais", "ai joué hier", "jouerai"], answer: 0, level: 4 },
  { q: "Si j'avais le temps, je ___ plus de français.", options: ["parlerais", "parlerai demain", "ai parlé"], answer: 0, level: 4 },
  { q: "Je cherche un travail ___ me permet de progresser.", options: ["qui", "que je suis", "dont hier"], answer: 0, level: 4 },
  { q: "Il faut que tu ___ à l'heure demain.", options: ["sois", "es hier", "seras hier"], answer: 0, level: 5 },
  { q: "Bien qu'il ___ fatigué, il a fini le service.", options: ["soit", "est hier", "sera hier"], answer: 0, level: 5 },
  { q: "« Je l'aurais appelé si j'avais eu son numéro » parle de…", options: ["un passé qui n'a pas eu lieu", "demain matin", "une habitude actuelle"], answer: 0, level: 5 },
  { q: "Cependant, en revanche, par conséquent servent à…", options: ["organiser une argumentation", "dire l'heure", "commander un café"], answer: 0, level: 5 },
];

export const delfMock: DelfMock = {
  titleFr: "DELF A1 — Lecture + Écriture (entraînement)",
  readingText:
    "Bonjour, je m'appelle Yasmine et j'habite à Lyon depuis deux ans. Je travaille dans une boulangerie le matin, de six heures à midi. L'après-midi, je vais à mon cours de français parce que je veux mieux parler avec les clients. Le samedi, je fais les courses au marché avec ma sœur. Nous achetons des légumes, du fromage et des fruits. Le dimanche, je me repose à la maison et j'appelle ma famille. J'aime ma vie à Lyon, mais je veux trouver un appartement plus grand l'année prochaine. Mon rêve, c'est d'ouvrir ma propre boulangerie un jour, avec des pains du Maroc et de France. Le week-end, elle aime aussi se promener dans le parc avec un livre. Elle parle souvent avec ses voisins et elle connaît maintenant les commerçants de sa rue. Chaque jour, son français devient un peu meilleur et elle est fière de son progrès.",
  readingQuestions: [
    { q: "Où habite Yasmine ?", options: ["À Paris", "À Lyon", "Au Maroc"], answer: 1, whyDarija: "Texte kaygoul : \"j'habite à Lyon depuis deux ans\".", whyEn: "The text says: \"j'habite à Lyon depuis deux ans\"." },
    { q: "Où travaille Yasmine ?", options: ["Dans une boulangerie", "Dans un hôtel", "Dans une banque"], answer: 0, whyDarija: "Katkhdem f boulangerie f sbah.", whyEn: "She works in a bakery in the morning." },
    { q: "Pourquoi va-t-elle au cours de français ?", options: ["Pour mieux parler avec les clients", "Pour dormir", "Pour voir sa sœur"], answer: 0, whyDarija: "Bghat tehder a7sen m3a les clients.", whyEn: "She wants to speak better with customers." },
    { q: "Avec qui fait-elle les courses le samedi ?", options: ["Avec son frère", "Avec sa sœur", "Toute seule"], answer: 1, whyDarija: "Katdir les courses m3a kht-ha nhar sebt.", whyEn: "She does the shopping with her sister on Saturdays." },
    { q: "Quel est le rêve de Yasmine ?", options: ["Partir en vacances", "Ouvrir sa propre boulangerie", "Acheter une voiture"], answer: 1, whyDarija: "Holmha thel boulangerie dyalha.", whyEn: "Her dream is to open her own bakery." },
  ],
  writingPromptDarija: "Kteb message l sahbek / sahbtek (40-60 kelma) : 9eddem rassek, goul fin saken, chnou katdir (khedma/9raya), w chnou bghiti tdir f mosta9bal. Sta3mel présent w futur.",
  writingPromptEn: "Write a message to a friend (40-60 words): introduce yourself, say where you live, what you do (work/studies), and what you want to do in the future. Use present and future.",
  writingChecklistDarija: [
    "Bdit b salut / bonjour w salit b à bientôt / merci",
    "Golt smiti w mnin ana (je m'appelle..., je viens de...)",
    "Golt fin saken (j'habite à...)",
    "Golt chnou kandir (je travaille / j'apprends le français)",
    "Golt projet l mosta9bal (je veux / je vais + verbe)",
    "40-60 kelma, phrases 9sar w wadhine",
  ],
  writingChecklistEn: [
    "I started with salut / bonjour and ended with à bientôt / merci",
    "I said my name and where I'm from (je m'appelle..., je viens de...)",
    "I said where I live (j'habite à...)",
    "I said what I do (je travaille / j'apprends le français)",
    "I said a future plan (je veux / je vais + verb)",
    "40-60 words, short clear sentences",
  ],
  modelAnswer:
    "Salut Lina ! Je m'appelle Adam et je viens du Maroc. J'habite à Paris, dans un petit studio. Je travaille dans un restaurant et j'apprends le français tous les jours. L'année prochaine, je veux trouver un travail stable et un appartement plus grand. À bientôt ! Adam",
};

export const shadowingSentences: ShadowingSentence[] = [
  { id: "sh-01", chunks: ["Bonjour Madame,", "je voudrais", "un café,", "s'il vous plaît."], full: "Bonjour Madame, je voudrais un café, s'il vous plaît.", darija: "Salam Madame, bghit 9ahwa, 3afak.", english: "Hello Madam, I would like a coffee, please.", focusDarija: "Rythme dyal politesse : pause sghir mora kol chunk.", focusEn: "Politeness rhythm: a small pause after each chunk." },
  { id: "sh-02", chunks: ["Je m'appelle Adam,", "je viens du Maroc", "et j'habite à Paris."], full: "Je m'appelle Adam, je viens du Maroc et j'habite à Paris.", darija: "Smiti Adam, ana mn lMaghrib w saken f Paris.", english: "My name is Adam, I come from Morocco and I live in Paris.", focusDarija: "Contractions : je m'appelle, j'habite (bla pause binathom).", focusEn: "Contractions: je m'appelle, j'habite (no pause inside)." },
  { id: "sh-03", chunks: ["Excusez-moi,", "vous pouvez répéter", "plus lentement,", "s'il vous plaît ?"], full: "Excusez-moi, vous pouvez répéter plus lentement, s'il vous plaît ?", darija: "Sme7 liya, t9der t3awed b chwiya, 3afak ?", english: "Excuse me, can you repeat more slowly, please?", focusDarija: "Liaison : vous‿pouvez ma kaynach, walakin \"plus lentement\" b rythme wa7ed.", focusEn: "Rhythm: \"plus lentement\" flows as one group." },
  { id: "sh-04", chunks: ["Hier,", "je suis allé au marché", "et j'ai acheté", "des légumes frais."], full: "Hier, je suis allé au marché et j'ai acheté des légumes frais.", darija: "Lbare7, mchit l souk w chrit khodra triya.", english: "Yesterday, I went to the market and bought fresh vegetables.", focusDarija: "Connecteur \"et\" kayrbet jouj actions b passé composé.", focusEn: "Connector \"et\" links two passé composé actions." },
  { id: "sh-05", chunks: ["Du coup,", "je vais appeler l'agence", "demain matin."], full: "Du coup, je vais appeler l'agence demain matin.", darija: "Donc, ghadi n3eyyet l agence gheda f sbah.", english: "So, I'm going to call the agency tomorrow morning.", focusDarija: "\"Du coup\" f lbedya, pause sghir, men be3d phrase kamla.", focusEn: "\"Du coup\" first, small pause, then the whole sentence." },
  { id: "sh-06", chunks: ["Je travaille", "du lundi au samedi,", "mais je me repose", "le dimanche."], full: "Je travaille du lundi au samedi, mais je me repose le dimanche.", darija: "Kankhdem mn tnin l sebt, walakin kanrta7 nhar lhad.", english: "I work Monday to Saturday, but I rest on Sundays.", focusDarija: "Connecteur \"mais\" = contrast, bdel ton dyal soutek 3ndo.", focusEn: "Connector \"mais\" = contrast; change your tone on it." },
  { id: "sh-07", chunks: ["T'as vu ?", "Le train", "est en retard", "de vingt minutes."], full: "T'as vu ? Le train est en retard de vingt minutes.", darija: "Chefti ? Train retard b 3chrin d9i9a.", english: "Did you see? The train is twenty minutes late.", focusDarija: "Oral : \"t'as\" = tu as, goulha b zerba f chunk wa7ed.", focusEn: "Spoken: \"t'as\" = tu as, say it fast as one chunk." },
  { id: "sh-08", chunks: ["D'abord je me lève,", "ensuite je prends", "mon petit déjeuner."], full: "D'abord je me lève, ensuite je prends mon petit déjeuner.", darija: "Lawel kanfi9, men be3d kanakhod ftouri.", english: "First I get up, then I have my breakfast.", focusDarija: "Connecteurs dyal tartib : d'abord... ensuite...", focusEn: "Order connectors: d'abord... ensuite..." },
  { id: "sh-09", chunks: ["Je suis sérieux,", "ponctuel", "et motivé", "pour ce travail."], full: "Je suis sérieux, ponctuel et motivé pour ce travail.", darija: "Ana sérieux, kanji f lwa9t w motivé l had lkhedma.", english: "I am serious, punctual and motivated for this job.", focusDarija: "Liste dyal qualités : rythme bhal musique, kelma b kelma.", focusEn: "List of qualities: a musical rhythm, word by word." },
  { id: "sh-10", chunks: ["Parce que j'apprends", "le français,", "je parle", "de mieux en mieux."], full: "Parce que j'apprends le français, je parle de mieux en mieux.", darija: "Hit kant3ellem lfrancais, kanhder a7sen b a7sen.", english: "Because I'm learning French, I speak better and better.", focusDarija: "\"Parce que\" = sabab, dima f chunk wa7ed m3a phrase dyalo.", focusEn: "\"Parce que\" = reason, always one chunk with its clause." },
  { id: "sh-11", chunks: ["On y va ?", "Ben oui,", "je suis prêt,", "allons-y !"], full: "On y va ? Ben oui, je suis prêt, allons-y !", darija: "Nemchiw ? Ben ah, ana wajed, yallah !", english: "Shall we go? Well yes, I'm ready, let's go!", focusDarija: "Oral : \"ben\" w \"on y va\" chunks 9sar w b zerba.", focusEn: "Spoken: \"ben\" and \"on y va\" are short, fast chunks." },
  { id: "sh-12", chunks: ["Merci beaucoup", "pour votre aide,", "c'est très gentil", "de votre part."], full: "Merci beaucoup pour votre aide, c'est très gentil de votre part.", darija: "Choukran bezzaf 3la lmousa3ada dyalek, hadchi gentil bezzaf mn 3ndek.", english: "Thank you very much for your help, that's very kind of you.", focusDarija: "Liaison : très‿gentil? La, walakin \"merci beaucoup\" chunk wa7ed.", focusEn: "\"Merci beaucoup\" as one warm chunk." },
  { id: "sh-13", chunks: ["L'année prochaine,", "je trouverai", "un appartement", "plus grand."], full: "L'année prochaine, je trouverai un appartement plus grand.", darija: "L3am jay, ghadi nel9a appartement kber.", english: "Next year, I will find a bigger flat.", focusDarija: "Futur simple : je trouverai, accent 3la lakher -rai.", focusEn: "Futur simple: je trouverai, stress on the ending -rai." },
  { id: "sh-14", chunks: ["Quand j'étais fatigué,", "je me suis reposé", "à la maison."], full: "Quand j'étais fatigué, je me suis reposé à la maison.", darija: "Mli kont 3ayyan, rta7t f dar.", english: "When I was tired, I rested at home.", focusDarija: "Imparfait (j'étais) + passé composé (je me suis reposé) f phrase wa7da.", focusEn: "Imparfait (j'étais) + passé composé (je me suis reposé) in one sentence." },
];
