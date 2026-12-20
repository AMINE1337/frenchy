import { grammarLevelsFr } from "./grammar-levels";
/**
 * Explications en français facile (A1) : phrases courtes, mots simples.
 * Les clés sont les ids des autres fichiers de données.
 */

export const grammarFr: Record<string, string> = {
  ...grammarLevelsFr,
  "etre-avoir":
    "Avec être, tu dis qui tu es : je suis Amine, elle est fatiguée. Avec avoir, tu dis ce que tu as : j'ai un frère, tu as un stylo. Pour l'âge, dis j'ai vingt ans, pas je suis vingt ans.",
  pronoms:
    "En français, mets toujours le petit mot devant le verbe : je, tu, il, elle, nous, vous, ils, elles. Dis tu avec un ami. Dis vous avec une personne importante, ou avec plusieurs personnes.",
  articles:
    "Chaque mot est masculin ou féminin, et le petit mot devant le montre : le pain, la maison, un café, une table. Au pluriel, dis les ou des. Apprends toujours le mot avec son petit mot.",
  "verbes-er":
    "Beaucoup de verbes finissent en -er, et la règle est la même : je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent. Tu apprends une règle, et tu peux utiliser beaucoup de verbes. C'est le présent : maintenant, ou tous les jours.",
  "verbes-cles":
    "Aller, faire, pouvoir et vouloir sont spéciaux : je vais, je fais, je peux, je veux. Tu les utilises tous les jours. Avec eux, tu dis où tu vas, ce que tu fais, et ce que tu peux ou veux faire.",
  negation:
    "Pour dire non, mets ne avant le verbe et pas après : je ne parle pas, tu ne viens pas. Jamais veut dire « pas un jour », rien veut dire « pas une chose », personne veut dire « pas un homme, pas une femme ». Quand tu parles, souvent tu dis seulement pas : je parle pas.",
  questions:
    "Avec est-ce que, tu poses une question facilement : est-ce que tu viens ? Où demande le lieu, quand demande le temps, pourquoi demande la raison, combien demande le prix. Tu peux aussi dire la phrase normale et monter la voix à la fin : tu viens ?",
  adjectifs:
    "L'adjectif change avec le mot : un grand garçon, une grande fille, des grands garçons. Souvent, il est après le mot : une maison blanche, un café chaud. Les couleurs sont aussi après le mot.",
  prepositions:
    "Ces petits mots disent où tu es, ou où tu vas : à Paris, en France, chez un ami, dans la maison. Sur veut dire en haut de la table, sous veut dire en bas de la table. Tu les utilises pour voyager et pour la vie de tous les jours.",
  "futur-proche":
    "Pour demain ou bientôt, c'est facile : aller au présent + le verbe sans changement. Je vais manger, tu vas partir, nous allons travailler. Les Français disent ça très souvent quand ils parlent.",
  "passe-compose":
    "C'est le passé pour une chose finie : hier, ce matin, la semaine dernière. Il a deux parties : avoir ou être au présent + le participe passé. Par exemple : j'ai mangé, j'ai travaillé, je suis allé.",
  "avoir-ou-etre":
    "La plupart des verbes prennent avoir : j'ai mangé, j'ai vu. Un petit groupe de verbes de mouvement prend être : je suis allé, elle est venue, nous sommes partis. Avec être, la fin du participe change : allé, allée, allés, allées.",
  "futur-simple":
    "C'est aussi pour demain et plus tard, mais on l'écrit plus souvent : dans les lettres, les annonces, les phrases officielles. Prends le verbe entier et ajoute ai, as, a, ons, ez, ont : je mangerai, tu partiras. Attention : aller devient j'irai, être devient je serai.",
  imparfait:
    "C'est le passé pour les habitudes et les descriptions : quand j'étais petit, je jouais dehors. Le passé composé dit une chose finie, l'imparfait dit comment c'était avant. Pour le former, pars de nous parlons et dis je parlais, tu parlais, nous parlions.",
  "verbes-irreguliers":
    "Les verbes les plus utilisés ne suivent pas la règle simple : je suis, j'ai, je vais, je fais, je peux, je veux. Apprends-les par cœur, petit à petit. Tu les dis tous les jours, alors ta mémoire va les garder.",
  possessifs:
    "Mon, ma et mes veulent dire « à moi », mais tu choisis avec le mot après : mon frère, ma sœur, mes amis. Ce n'est pas toi qui choisis, c'est le mot après. Ton, ta, tes et son, sa, ses marchent de la même façon.",
  "partitif-quantites":
    "Quand la quantité n'est pas exacte, dis du pain, de la soupe, de l'eau, des pâtes. Après beaucoup, un peu, un kilo, ou pas, mets seulement de : beaucoup de pain, un kilo de pommes, pas d'argent. Tu utilises ça au marché et à table.",
  "verbes-reflechis":
    "Ici, l'action revient sur la même personne : je me lève, je me lave, je me couche. Le petit mot change avec la personne : me, te, se, nous, vous, se. Tu utilises ces verbes tous les matins et tous les soirs.",
  imperatif:
    "C'est pour demander ou dire de faire quelque chose : écoute, viens ici, allons-y, écoutez. Il n'y a pas de je, tu ou vous devant le verbe. Il y a seulement trois formes : tu, nous et vous.",
  comparatif:
    "Pour comparer deux choses, dis plus... que, moins... que, ou aussi... que : Paris est plus grand que ma ville. Meilleur est pour une chose : ce café est meilleur. Mieux est pour une action : il parle mieux.",
  superlatif:
    "Le comparatif compare deux choses. Le superlatif dit qui est numéro un dans tout le groupe : le plus grand, la plus belle, le moins cher. Pour bon, dis le meilleur, pas « le plus bon ». Après, mets de et le groupe : le plus rapide de l'équipe.",
  "pronoms-cod-coi":
    "Un pronom remplace un nom et va avant le verbe : tu connais Sara ? Oui, je la connais. Le, la et les remplacent une chose ou une personne directe. Lui et leur remplacent « à + personne » : je téléphone à Sara, je lui téléphone ; je parle à mes parents, je leur parle.",
  "y-en":
    "Y remplace un lieu avec à, dans ou chez : tu vas à Paris ? Oui, j'y vais. En remplace de, du, des ou une quantité : tu veux du café ? Oui, j'en veux. Avec un nombre, dis aussi en : combien de frères ? J'en ai deux.",
  relatif:
    "Qui, que et où lient deux phrases. Qui est le sujet, et le verbe vient après : l'homme qui parle. Que est l'objet : le livre que je lis. Où est pour un lieu ou un moment : la ville où j'habite, le jour où je suis arrivé.",
  "conditionnel-politesse":
    "Je veux est un peu fort. Pour demander poliment, dis je voudrais : je voudrais un café, s'il vous plaît. J'aimerais visiter Paris. Pourriez-vous répéter ? C'est la forme polie. Avec si et l'imparfait, tu dis un rêve : si j'avais de l'argent, je voyagerais.",
  "passe-recent-progressif":
    "Venir de + verbe veut dire : c'est fini maintenant, il y a deux minutes. Je viens de manger, elle vient d'arriver. Être en train de + verbe veut dire : je le fais maintenant, je suis au milieu. Je suis en train de travailler, ne me dérange pas.",
  "modaux-infinitif":
    "Devoir, pouvoir et vouloir vont avec un deuxième verbe sans changement : je dois partir, je peux aider, je veux apprendre. Il faut veut dire : c'est nécessaire, pour tout le monde. Il faut travailler, il faut un passeport.",
  "negation-complete":
    "Il n'y a pas seulement ne... pas. Ne... plus veut dire : avant oui, maintenant non. Ne... jamais veut dire : pas un jour. Ne... rien veut dire : pas une chose. Ne... personne veut dire : pas un homme, pas une femme. Ne... aucun veut dire : pas un seul. Quand tu parles, souvent tu dis seulement pas, plus, jamais : je sais pas, je fume plus.",
};

export const pronunciationFr: Record<string, string> = {
  "nasales-an-on":
    "Ouvre la bouche comme pour « a », et laisse l'air sortir aussi par le nez. Ne dis pas le n fort à la fin : enfant, dans, vent. Pour on, fais la bouche ronde comme pour « o », avec l'air par le nez : bon, maison, on.",
  "nasales-in-un":
    "Pain, vin, main et lundi ont le même son, avec l'air par le nez et les lèvres pas rondes. Un a un son proche, un peu plus rond. À Paris, beaucoup de gens disent un comme in : ce n'est pas grave si tu fais pareil.",
  "lettres-muettes":
    "À la fin d'un mot, souvent on n'entend pas e, s, x, t, d ou p : vous parlez, les enfants, trop, petit. Ne lis pas toutes les lettres. Écoute la fin du mot : souvent, elle est silencieuse.",
  liaisons:
    "Quand un mot finit par une lettre silencieuse et le mot après commence par une voyelle, la lettre parle et colle les deux mots : les amis, vous avez, un ami. Le s devient « z », le n reste « n ». Ce n'est pas toujours : après et, on ne colle pas.",
  "ou-vs-u":
    "Ou est facile : bouche ronde, langue derrière, comme dans tout et nous. U est nouveau : ta langue dit « i », mais tes lèvres sont rondes comme pour ou : tu, rue, salut. Petit changement de bouche, nouveau mot : tu n'est pas tout.",
  "eu-e-accents":
    "É est petit et fermé, avec un petit sourire : thé, café, été. È est plus ouvert : très, père, frère. Pour eu, les lèvres sont rondes : deux et bleu sont fermés, neuf et sœur sont plus ouverts.",
  "oi-ill":
    "Oi se dit toujours « wa » : moi, toi, trois, boire. Ill se dit souvent « y » : fille, famille, travail. Ce sont deux règles faciles, et tu les vois très souvent.",
  "gn-r":
    "Gn est un seul son : la langue touche le haut de la bouche, et n et y sont ensemble : montagne, gagner, Espagne. Le r français vient de derrière la gorge, avec un petit air, et la langue bouge peu. Ton r normal est compris, mais le r de la gorge est plus français.",
  "e-caduc-enchainement":
    "Quand tu parles, le petit e tombe souvent : je te le dis devient « j'te l'dis », je ne sais pas devient « chais pas ». C'est normal, ce n'est pas une faute. Et quand un mot finit par une consonne que tu entends, elle colle au mot après : elle est, il habite à Paris. La liaison, c'est différent : une lettre silencieuse parle, comme les amis.",
  "intonation-questions":
    "Ta voix dit si c'est une question ou une réponse. Pour une question, la voix monte à la fin : tu viens ? ↗. Pour une réponse, la voix descend : je viens demain. ↘. Avec est-ce que, la question est claire et facile. Viens-tu ? est plus officiel, pour écrire. Pour une exclamation, la voix monte et descend avec force : c'est super !",
};

export const theoryFr: Record<string, { idea: string; how: string }> = {
  spacing: {
    idea: "Tu retiens mieux si tu révises un peu, plusieurs jours. Tout en un seul jour, tu oublies vite.",
    how: "Ici, chaque mot a un jour de révision : après 10 minutes, 1 jour, 3 jours, 7 jours, 14 jours, puis 30 jours. Reviens quand le mot est à réviser.",
  },
  retrieval: {
    idea: "Chercher le mot dans ta tête aide ta mémoire. Lire la réponse seulement aide moins.",
    how: "Ici, le Sprint de 60 secondes : écris le mot de ta tête, sans choix et sans aide.",
  },
  interleaving: {
    idea: "Mélanger les questions aide ton cerveau à choisir la bonne réponse. Toujours la même chose, c'est trop facile.",
    how: "Ici, une session mélangée : mots, grammaire, oral, conjugaison, phrases. Jamais deux fois la même chose à la suite.",
  },
  "dual-coding": {
    idea: "Un mot avec une image, c'est deux chemins pour ta mémoire. C'est plus facile à retenir qu'un mot seul.",
    how: "Ici, choisis un emoji pour un mot difficile et écris ta petite phrase. L'image va revenir pour t'aider.",
  },
  mnemonic: {
    idea: "Un lien drôle entre le mot nouveau et un mot que tu connais aide ta mémoire. Les choses bizarres restent dans la tête.",
    how: "Ici, écris ton aide-mémoire avec tes mots, par exemple une image drôle pour le mot nouveau. Plus c'est bizarre, mieux tu retiens.",
  },
  feynman: {
    idea: "Si tu peux expliquer avec des mots simples, tu comprends vraiment. Si c'est difficile, il manque encore quelque chose.",
    how: "Ici, explique une règle de grammaire avec tes mots simples. L'application cherche les idées importantes dans ton texte.",
  },
  noticing: {
    idea: "Tu apprends quand tu vois la différence entre ta phrase et la phrase correcte. Tes yeux doivent voir le petit changement.",
    how: "Ici, dans Error Hunt, trouve le mot faux dans la phrase et corrige-le.",
  },
  output: {
    idea: "Lire ne suffit pas. Écrire et parler montrent ce que tu ne sais pas encore.",
    how: "Ici, un journal tous les jours : écris 3 à 5 phrases. L'application regarde tes phrases, tes temps et tes petits mots de liaison.",
  },
  "input-i1": {
    idea: "Le bon texte est facile, avec juste un peu de nouveau. Trop difficile, tu es fatigué ; trop facile, tu n'apprends rien.",
    how: "Ici, l'application dit combien de mots tu connais déjà dans chaque histoire. Elle te montre l'histoire parfaite pour toi maintenant.",
  },
  deliberate: {
    idea: "Travaille surtout tes points faibles, avec une réponse rapide. Répéter seulement les choses faciles aide peu.",
    how: "Ici, l'entraînement vise les mots et les catégories de tes erreurs. Le carnet garde tes fautes pour les retravailler.",
  },
  desirable: {
    idea: "Une petite difficulté aide ta mémoire : pas de choix, peu de temps. C'est dur maintenant, mais plus facile demain.",
    how: "Ici, le Sprint et le test « sûr ou pas sûr » sans aide. L'effort d'aujourd'hui rend le mot facile demain.",
  },
  metacognition: {
    idea: "C'est savoir ce que tu sais, et ce que tu ne sais pas. Le danger, c'est d'être sûr mais faux.",
    how: "Ici, avant chaque réponse, dis « sûr » ou « pas sûr ». À la fin, regarde si tu avais raison d'être sûr.",
  },
  pareto: {
    idea: "Un petit nombre de mots revient dans beaucoup de conversations. Apprends ces mots d'abord.",
    how: "Ici, les 100 mots et les 20 verbes les plus importants, avec une liste à cocher et un quiz spécial.",
  },
  chunking: {
    idea: "Une phrase entière est plus facile qu'un mot après l'autre. Ton cerveau garde la phrase comme un seul bloc.",
    how: "Ici, apprends les phrases prêtes comme un bloc, par exemple « je voudrais... ». Tu les retrouves aussi dans la session mélangée.",
  },
  tbl: {
    idea: "Tu apprends une langue en faisant une vraie chose : appeler, acheter, prendre un rendez-vous.",
    how: "Ici, une session avec des parties claires : réviser, apprendre, converser. Et des missions de la vraie vie à faire dehors.",
  },
  sdt: {
    idea: "Ta motivation est forte quand tu choisis, quand tu vois tes progrès, et quand ton but est clair.",
    how: "Ici, un plan de la semaine avec ton temps et ton but : examen, travail ou conversation. Les points XP montrent tes progrès.",
  },
};

export const oralFr: Record<string, { meaning: string; note: string }> = {
  chuis: {
    meaning: "C'est « je suis » dit vite : je suis fatigué, je suis là.",
    note: "Avec les amis, oui. Dans un document ou un examen, écris je suis.",
  },
  tes: {
    meaning: "C'est « tu es » dit vite : tu es où, tu es fatigué ?",
    note: "Avec un ami, oui. Avec une personne importante, dis vous êtes.",
  },
  tas: {
    meaning: "C'est « tu as » dit vite : tu as un stylo, tu as vu ?",
    note: "Avec un ami, oui. Avec une personne importante, dis vous avez.",
  },
  jte: {
    meaning: "C'est « je te » dit vite : je te dis, je te rappelle.",
    note: "Avec les amis, oui. Dans un texte officiel, écris je te en entier.",
  },
  ya: {
    meaning: "C'est « il y a » dit vite : il y a du pain, il y a un problème.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours. À l'écrit, mets il y a.",
  },
  "chais-pas": {
    meaning: "C'est « je ne sais pas » dit très vite : je n'ai pas la réponse.",
    note: "Avec les amis, oui. Pas avec le patron, et jamais dans un examen.",
  },
  "chuis-pas": {
    meaning: "C'est « je ne suis pas » dit vite : je ne suis pas fatigué, je ne suis pas là.",
    note: "Avec les amis, oui. Dans un document, écris je ne suis pas.",
  },
  jvais: {
    meaning: "C'est « je vais » dit vite, souvent avant un verbe : je vais manger.",
    note: "Avec les amis, oui. Dans un texte officiel, écris je vais.",
  },
  faut: {
    meaning: "C'est « il faut » dit vite : il faut partir, c'est nécessaire.",
    note: "Tu peux dire ça partout quand tu parles. À l'écrit, mets il faut.",
  },
  tveux: {
    meaning: "C'est « tu veux » dit vite : tu veux un café ?",
    note: "Avec les amis et dans les messages, oui. Pas dans un texte officiel.",
  },
  "jpeux-pas": {
    meaning: "C'est « je ne peux pas » dit vite : ce n'est pas possible pour moi.",
    note: "Avec les amis, oui. Avec le patron, dis je ne peux pas, c'est plus poli.",
  },
  "a-plus": {
    meaning: "C'est « à plus tard » en court : on se voit plus tard.",
    note: "Avec les amis, oui. Avec une personne importante, dis au revoir ou à bientôt.",
  },
  "tas-vu": {
    meaning: "C'est « tu as vu » dit vite, pour demander : tu as vu ça ?",
    note: "Avec un ami, oui. Avec une personne importante, dis vous avez vu ?",
  },
  "cest-pas": {
    meaning: "C'est « ce n'est pas » dit vite : ce n'est pas vrai, ce n'est pas ici.",
    note: "Avec les amis, oui. Dans un texte officiel, écris ce n'est pas.",
  },
  "je-sais-pas": {
    meaning: "C'est « je ne sais pas » sans le ne : je n'ai pas la réponse.",
    note: "Tu peux dire ça partout quand tu parles. À l'écrit, mets je ne sais pas.",
  },
  "je-peux-pas-r": {
    meaning: "C'est « je ne peux pas » sans le ne : ce n'est pas possible pour moi.",
    note: "Tu peux dire ça partout quand tu parles. À l'écrit, mets je ne peux pas.",
  },
  "jai-pas": {
    meaning: "C'est « je n'ai pas » dit vite : je n'ai pas d'argent, je n'ai pas le temps.",
    note: "Avec les amis, oui. Dans un texte officiel, écris je n'ai pas.",
  },
  "il-est-pas-la": {
    meaning: "C'est « il n'est pas là » sans le ne : il n'est pas ici maintenant.",
    note: "Avec les amis, oui. Dans un texte officiel, écris il n'est pas là.",
  },
  "je-veux-pas": {
    meaning: "C'est « je ne veux pas » sans le ne : non, je ne veux pas ça.",
    note: "Avec les amis, oui. Pour refuser poliment, ajoute merci : non merci.",
  },
  "ya-pas": {
    meaning: "C'est « il n'y a pas » dit vite : il n'y a pas de problème, il n'y a rien.",
    note: "Avec les amis, oui. À l'écrit, mets il n'y a pas.",
  },
  "je-comprends-pas": {
    meaning: "C'est « je ne comprends pas » sans le ne : les mots ne sont pas clairs pour moi.",
    note: "Tu peux dire ça partout, sans peur. C'est une phrase très utile pour apprendre.",
  },
  "tu-viens-pas": {
    meaning: "C'est une question avec la voix : tu ne viens pas avec nous ?",
    note: "Avec un ami, oui. Avec une personne importante, dis vous ne venez pas ?",
  },
  "on-y-va-pas": {
    meaning: "C'est « on n'y va pas » sans le ne : nous n'allons pas là-bas.",
    note: "Avec les amis, oui. Dans un texte officiel, écris on n'y va pas.",
  },
  ptit: {
    meaning: "C'est « petit » dit vite : un petit café, un petit moment.",
    note: "Avec les amis, oui. À l'écrit, mets petit en entier.",
  },
  boulot: {
    meaning: "C'est le travail, dit de façon familière : je vais au travail.",
    note: "Avec les amis, oui. Dans un entretien, dis le travail, c'est plus sérieux.",
  },
  bosser: {
    meaning: "C'est travailler, dit de façon familière : je travaille demain.",
    note: "Avec les amis, oui. Avec le patron, dis travailler.",
  },
  fric: {
    meaning: "C'est l'argent, en argot : je n'ai pas d'argent.",
    note: "Attention : seulement avec les amis. Pas avec le patron, pas à la banque.",
  },
  pote: {
    meaning: "C'est un ami, dit de façon familière : c'est mon ami.",
    note: "Avec les amis, oui. Dans un texte officiel, dis un ami.",
  },
  truc: {
    meaning: "C'est une chose quand tu ne connais pas son nom : ce truc, là.",
    note: "Avec les amis, oui. Au travail, essaie de dire le vrai nom de la chose.",
  },
  machin: {
    meaning: "C'est une chose dont tu as oublié le nom, comme truc.",
    note: "Avec les amis, oui. Pas avec le patron : cherche le vrai mot.",
  },
  galere: {
    meaning: "C'est une situation difficile, un gros problème : c'est très difficile.",
    note: "Avec les amis, oui. Dans un entretien, dis c'est difficile, c'est plus calme.",
  },
  ouf: {
    meaning: "C'est fou ou incroyable : c'est incroyable, c'est énorme !",
    note: "Avec les amis, oui, c'est un mot de jeunes. Pas avec le patron.",
  },
  kiffer: {
    meaning: "C'est aimer beaucoup : j'aime beaucoup ça, c'est super.",
    note: "Avec les amis, oui, c'est un mot de jeunes. Pas dans un texte officiel.",
  },
  grave: {
    meaning: "Ici, ça veut dire très, vraiment : c'est très bien, vraiment bien.",
    note: "Avec les amis seulement. Avec le patron, dis très bien.",
  },
  carrement: {
    meaning: "C'est oui, vraiment, complètement : oui, c'est vrai à cent pour cent !",
    note: "Avec les amis, oui. Pour répondre poliment, dis oui, bien sûr.",
  },
  nickel: {
    meaning: "C'est parfait, très bien : c'est parfait, rien à changer.",
    note: "Avec les amis, oui. Au travail, tu peux dire c'est parfait, c'est plus sérieux.",
  },
  "ca-marche": {
    meaning: "Ça veut dire d'accord, ou ça fonctionne : oui, c'est bon pour moi.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  tinquiete: {
    meaning: "C'est « ne t'inquiète pas » en court : ce n'est pas grave, reste calme.",
    note: "Avec un ami, oui. Avec une personne importante, dis ne vous inquiétez pas.",
  },
  sympa: {
    meaning: "C'est sympathique en court : gentil, agréable, on l'aime bien.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  resto: {
    meaning: "C'est le restaurant en court : on mange au restaurant.",
    note: "Tu peux dire ça partout quand tu parles. À l'écrit officiel, mets restaurant.",
  },
  aprem: {
    meaning: "C'est l'après-midi en court : cet après-midi, après le repas de midi.",
    note: "Avec les amis, oui. Dans un rendez-vous officiel, dis l'après-midi.",
  },
  dispo: {
    meaning: "C'est disponible en court : tu es libre demain ?",
    note: "Avec les amis, oui. Au travail, dis disponible, c'est plus sérieux.",
  },
  "ca-me-va": {
    meaning: "Ça veut dire : c'est bon pour moi, l'heure ou l'idée me convient.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  "pas-de-souci": {
    meaning: "Ça veut dire : il n'y a pas de problème, tout va bien.",
    note: "Tu peux dire ça partout, c'est poli et simple.",
  },
  "du-coup-exp": {
    meaning: "Ça veut dire donc, alors : à cause de ça, le résultat est...",
    note: "Tu peux dire ça partout quand tu parles. À l'écrit officiel, mets donc.",
  },
  "en-fait-exp": {
    meaning: "Ça veut dire en réalité : je corrige, ou j'ajoute une information vraie.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  "bref-exp": {
    meaning: "Ça veut dire en résumé : je finis l'histoire avec l'idée principale.",
    note: "Tu peux dire ça partout quand tu parles, pour finir une longue histoire.",
  },
  "au-fait": {
    meaning: "Ça veut dire : je change de sujet, j'ai une autre chose à dire.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  ben: {
    meaning: "C'est un petit mot quand tu réfléchis avant de répondre : eh bien...",
    note: "Avec les amis, oui. Dans un entretien, réponds directement, sans ben.",
  },
  "quand-meme-exp": {
    meaning: "Ça veut dire malgré tout : c'est cher, mais c'est vrai quand même.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  "nimporte-quoi": {
    meaning: "Ça veut dire des bêtises, des choses sans sens : ce n'est pas sérieux.",
    note: "Attention : ça peut sonner dur et fâché. Ne le dis pas au patron ni à un inconnu.",
  },
  "laisse-tomber": {
    meaning: "Ça veut dire oublie ça, ce n'est pas important, on arrête.",
    note: "Avec les amis, oui. Avec une personne importante, dis ce n'est pas grave.",
  },
  "ca-y-est": {
    meaning: "Ça veut dire c'est fini, c'est prêt, on a réussi.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  "tant-pis": {
    meaning: "Ça veut dire : c'est dommage, mais on accepte, on continue.",
    note: "Tu peux dire ça partout, c'est calme et simple.",
  },
  "tant-mieux": {
    meaning: "Ça veut dire : c'est une bonne nouvelle, je suis content pour toi.",
    note: "Tu peux dire ça partout, c'est gentil et positif.",
  },
  "parce-que": {
    meaning: "Ça donne la raison et répond à pourquoi : je reste parce que je suis fatigué.",
    note: "Tu peux dire ça partout, à l'oral et à l'écrit.",
  },
  "du-coup": {
    meaning: "Ça veut dire donc, alors : à cause de ça, voilà le résultat.",
    note: "Tu peux dire ça partout quand tu parles. À l'écrit officiel, mets donc.",
  },
  "en-fait": {
    meaning: "Ça veut dire en réalité : je corrige une idée ou j'ajoute un détail vrai.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  bref: {
    meaning: "Ça veut dire en résumé : je dis seulement l'idée principale, pour finir.",
    note: "Tu peux dire ça partout quand tu parles, après une longue histoire.",
  },
  donc: {
    meaning: "Ça montre le résultat : il pleut, donc je reste à la maison.",
    note: "Tu peux dire ça partout, à l'oral et à l'écrit.",
  },
  alors: {
    meaning: "Ça commence une question ou un résultat : alors, tu viens ? Alors, on part.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  mais: {
    meaning: "Ça montre une différence, un contraire : je veux venir, mais je suis fatigué.",
    note: "Tu peux dire ça partout, à l'oral et à l'écrit.",
  },
  "quand-meme": {
    meaning: "Ça veut dire malgré tout : c'est difficile, mais je le fais quand même.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  dabord: {
    meaning: "Ça veut dire en premier, avant les autres choses : d'abord, je mange.",
    note: "Tu peux dire ça partout, pour mettre tes idées dans l'ordre.",
  },
  ensuite: {
    meaning: "Ça veut dire après, la chose suivante : ensuite, je pars au travail.",
    note: "Tu peux dire ça partout, après d'abord.",
  },
  enfin: {
    meaning: "Ça veut dire à la fin, la dernière chose. Ça peut aussi dire : ouf, c'est fini !",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  "par-exemple": {
    meaning: "Ça donne un exemple pour expliquer : par exemple, le pain, le riz, les pâtes.",
    note: "Tu peux dire ça partout, à l'oral et à l'écrit.",
  },
  "en-plus": {
    meaning: "Ça ajoute une idée en plus : il est gentil, et en plus il aide toujours.",
    note: "Tu peux dire ça partout, dans la vie de tous les jours.",
  },
  "par-contre": {
    meaning: "Ça montre l'autre côté, le contraire : le café est bon, par contre il est cher.",
    note: "Tu peux dire ça partout, pour comparer deux idées.",
  },
};

export const chunkFr: Record<string, string> = {
  "chunk-01": "Dis ça à un ami quand tu n'as pas bien entendu et tu veux écouter encore une fois.",
  "chunk-02": "Dis ça poliment à une personne que tu ne connais pas, quand tu as besoin d'aide.",
  "chunk-03": "Dis ça au café ou au restaurant pour commander poliment, sans donner un ordre.",
  "chunk-04": "Dis ça dans un magasin ou au marché pour demander le prix d'une chose.",
  "chunk-05": "Dis ça dans un café, une gare ou un magasin pour trouver les toilettes.",
  "chunk-06": "Dis ça à une personne dans la rue quand tu cherches le train et tu ne trouves pas le chemin.",
  "chunk-07": "Dis ça à la boulangerie ou dans un magasin pour savoir s'il y a encore du pain.",
  "chunk-08": "Dis ça à un ami pour décider ensemble du lieu de votre rendez-vous.",
  "chunk-09": "Dis ça pour demander l'heure d'un rendez-vous, d'un départ ou d'un cours.",
  "chunk-10": "Dis ça à un ami quand tu veux recevoir son adresse sur ton téléphone.",
  "chunk-11": "Dis ça pour dire oui : l'heure ou l'idée est bonne pour toi.",
  "chunk-12": "Dis ça quand tu acceptes une invitation avec joie, pour montrer que tu es content.",
  "chunk-13": "Dis ça pour dire oui et confirmer : vous vous voyez demain.",
  "chunk-14": "Dis ça pour accepter une offre poliment, avec plaisir.",
  "chunk-15": "Dis ça quand une heure, un lieu ou une idée te convient bien.",
  "chunk-16": "Dis ça pour répondre oui avec force : c'est sûr, c'est évident.",
  "chunk-17": "Dis ça quand vous partez ensemble maintenant, pour donner de l'énergie au groupe.",
  "chunk-18": "Dis ça pour refuser doucement quand ce n'est pas possible pour toi.",
  "chunk-19": "Dis ça pour expliquer que tu n'es pas libre aujourd'hui, parce que tu as beaucoup de choses à faire.",
  "chunk-20": "Dis ça pour refuser aujourd'hui mais garder la porte ouverte pour un autre jour.",
  "chunk-21": "Dis ça pour refuser poliment une offre de nourriture ou d'aide, parce que tu as assez.",
  "chunk-22": "Dis ça quand tu ne veux pas sortir et tu veux rester chez toi, tranquillement.",
  "chunk-23": "Dis ça pour expliquer que le prix est trop haut pour ton argent.",
  "chunk-24": "Dis ça de façon sérieuse, au travail ou pour un rendez-vous, quand tu n'es pas libre.",
  "chunk-25": "Dis ça vite quand tu arrives après l'heure, pour t'excuser tout de suite.",
  "chunk-26": "Dis ça pour t'excuser d'un retard, de façon plus sérieuse ou dans un message.",
  "chunk-27": "Dis ça poliment quand tu as fait une erreur et tu veux le reconnaître.",
  "chunk-28": "Dis ça quand tes oreilles n'ont pas entendu, pour demander de parler encore.",
  "chunk-29": "Dis ça pour montrer que tu es honnête : l'erreur vient de toi.",
  "chunk-30": "Dis ça avant une question à un inconnu, pour commencer poliment.",
  "chunk-31": "Dis ça avec un petit pardon quand tu passes très près d'une personne.",
  "chunk-32": "Dis ça quand un mot ou une phrase n'est pas clair et tu veux le sens.",
  "chunk-33": "Dis ça honnêtement quand les mots ne sont pas clairs pour toi, pour recevoir de l'aide.",
  "chunk-34": "Dis ça à un ami qui parle trop vite pour toi.",
  "chunk-35": "Dis ça à un ami quand tu veux écouter encore, mais doucement et clairement.",
  "chunk-36": "Dis ça pour apprendre un mot nouveau en français, avec une chose ou une idée.",
  "chunk-37": "Dis ça pour demander une explication plus claire, avec un exemple.",
  "chunk-38": "Dis ça au début d'une conversation pour expliquer ton niveau, alors la personne parle doucement.",
  "chunk-39": "Dis ça quand tu veux voir le mot écrit, pour le comprendre et le retenir.",
  "chunk-40": "Dis ça le matin ou dans la journée, poliment, à une personne importante ou inconnue.",
  "chunk-41": "Dis ça quand une personne t'aide beaucoup et tu veux montrer ta gratitude.",
  "chunk-42": "Dis ça pour répondre gentiment quand une personne te dit merci.",
  "chunk-43": "Dis ça dans un magasin ou un café pour demander poliment et remercier en même temps.",
  "chunk-44": "Dis ça en partant, pour souhaiter une belle journée à la personne.",
  "chunk-45": "Dis ça la première fois que tu rencontres une personne, pour être poli.",
  "chunk-46": "Dis ça pour dire au revoir quand tu penses revoir la personne dans peu de temps.",
  "chunk-47": "Dis ça dans la rue ou dans une gare quand tu ne connais pas le chemin et tu veux de l'aide.",
  "chunk-48": "Dis ça pour commencer à expliquer ton souci à une personne qui peut t'aider.",
  "chunk-49": "Dis ça dans une agence ou un restaurant pour dire que tu veux un emploi.",
  "chunk-50": "Dis ça quand tu te présentes et tu dis la ville de ta maison.",
  "chunk-51": "Dis ça pour expliquer que ton corps est fatigué et tu as besoin de repos.",
  "chunk-52": "Dis ça pour parler du temps qu'il fait, une petite conversation facile avec tout le monde.",
  "chunk-53": "Dis ça pour dire où tu vas faire tes courses pour la maison.",
  "chunk-54": "Dis ça à un ami pour proposer un repas ensemble, de façon simple et gentille.",
  "chunk-55": "Dis ça à un ami pour demander la ville ou le quartier de sa maison.",
  "chunk-56": "Dis ça à la fin d'un appel pour promettre un nouvel appel plus tard.",
};

export const storyGlossaryFr: Record<string, string> = {
  "une annonce": "Un texte court qui dit : il y a un travail ici, ou une chose à vendre.",
  "le nettoyage": "Le travail de rendre une maison, un bureau ou un hôtel propre.",
  "préparer": "Faire une chose avant, pour être prêt : préparer un repas, préparer un examen.",
  "l'expérience": "Ce que tu as déjà fait dans ta vie ou ton travail, et que tu connais bien.",
  ponctuel: "Une personne ponctuelle arrive à l'heure, jamais en retard.",
  envoyer: "Faire partir une lettre, un message ou un colis vers une autre personne.",
  "garder espoir": "Continuer à croire que les choses vont aller bien, même si c'est difficile.",
  "t'as (= tu as)": "C'est « tu as » dit vite, avec les amis : tu as des réponses ?",
  "du coup": "Ça veut dire donc, alors : à cause de ça, voilà le résultat.",
  imprimer: "Mettre un texte ou une photo du téléphone ou de l'ordinateur sur du papier.",
  sonner: "Faire un bruit pour appeler : le téléphone sonne, la porte sonne.",
  inconnu: "Pas connu : un numéro inconnu, c'est un numéro que tu ne connais pas.",
  "le cœur battait": "Son cœur faisait boum boum très vite, parce qu'il avait peur ou il était stressé.",
  doucement: "Lentement et sans bruit, avec calme.",
  stressé: "Pas calme, un peu inquiet, avec la tête pleine de soucis.",
  respirer: "Prendre l'air dans le corps, puis le laisser sortir, par le nez ou la bouche.",
  lentement: "Pas vite, petit à petit, avec du temps.",
  "un agenda": "Un petit livre ou une application pour écrire tes rendez-vous et tes dates.",
  "sauter de joie": "Sauter parce que tu es très content, avec un grand sourire.",
  "ben voilà": "Petite phrase orale qui veut dire : voilà, c'est fait, c'est comme ça !",
  "se lever tôt": "Sortir du lit le matin de bonne heure, avant les autres.",
  "une chemise propre": "Une chemise lavée, sans tache, prête à porter.",
  "un dossier": "Des papiers importants ensemble, dans une pochette ou sur l'ordinateur.",
  répéter: "Dire ou faire la même chose encore une fois, pour apprendre ou être sûr.",
  "asseyez-vous": "Phrase polie qui veut dire : prenez une chaise, mettez-vous assis.",
  "en équipe": "Avec d'autres personnes, ensemble, pour faire le même travail.",
  "la disponibilité": "Le temps libre que tu as : quand tu peux travailler ou venir.",
  noter: "Écrire une information sur du papier ou un téléphone, pour ne pas oublier.",
  "la formation": "Des cours pour apprendre un travail ou une nouvelle chose.",
  "fier de lui": "Content de lui-même, parce qu'il a bien fait quelque chose.",
  nerveux: "Pas calme avant un moment important : les mains bougent, le cœur va vite.",
  "préparer les tables": "Mettre les assiettes, les verres et les serviettes sur les tables, avant les clients.",
  "la cuisine": "La pièce de la maison où on prépare les repas.",
  "courir partout": "Courir dans tous les endroits, très vite, parce qu'il y a beaucoup de travail.",
  renverser: "Faire tomber un liquide ou une chose par terre, sans le vouloir.",
  "l'équilibre": "Rester debout sans tomber, avec le corps stable.",
  "t'as (= tu as) bien travaillé": "Phrase orale qui veut dire : tu as bien travaillé, bravo.",
  "t'es (= tu es)": "C'est « tu es » dit vite, avec les amis.",
  "pleurer de joie": "Pleurer parce que tu es très content, pas parce que tu es triste.",
  "petit à petit": "Lentement, une petite partie après l'autre.",
  "le salaire": "L'argent que tu reçois chaque mois pour ton travail.",
  "ouvrir un compte": "Commencer un compte à la banque, pour garder ton argent.",
  "un justificatif de domicile": "Un papier officiel qui montre l'adresse de ta maison.",
  "une carte bancaire": "La petite carte de la banque pour payer et prendre de l'argent.",
  signer: "Écrire ton nom sur un papier officiel, pour dire : je suis d'accord.",
  "par la poste": "Avec le courrier : la lettre voyage et arrive dans ta boîte.",
  "un virement": "Envoyer de l'argent d'un compte de banque à un autre compte.",
  inquiet: "Un peu peur dans la tête, parce qu'un problème est possible.",
  "un chiffre faux": "Un numéro qui n'est pas correct, une erreur dans les chiffres.",
  vérifier: "Regarder encore une fois, lentement, pour être sûr que c'est correct.",
  "une association": "Un groupe de personnes qui aide les autres, sans chercher l'argent.",
  "un petit budget": "Peu d'argent pour vivre ou pour acheter des choses.",
  "une distribution": "Donner des choses à beaucoup de personnes, par exemple de la nourriture.",
  "des produits de base": "Les choses simples et nécessaires : le riz, le lait, le pain, l'huile.",
  timide: "Une personne timide parle peu avec les inconnus, elle est un peu gênée.",
  "une bénévole": "Une femme qui aide gratuitement, sans salaire, parce qu'elle veut aider.",
  "s'inscrire": "Écrire ton nom sur une liste pour participer ou recevoir quelque chose.",
  "ce qu'il te faut": "Les choses nécessaires pour toi, ce que tu dois avoir.",
  respectueux: "Une personne respectueuse parle poliment et fait attention aux autres.",
  "rendre la gentillesse": "Aider une personne parce qu'elle t'a aidé avant, avec le même cœur.",
  "une ligne": "Le chemin d'un train ou d'un métro, avec un numéro ou une couleur.",
  rouler: "Avancer sur la route ou sur les rails : le train roule, la voiture roule.",
  "une station": "L'endroit où le train ou le métro s'arrête pour les voyageurs.",
  soudain: "Tout d'un coup, sans prévenir, en une seconde.",
  "le mauvais train": "Le train qui ne va pas dans la bonne direction, pas le tien.",
  descendre: "Aller en bas, ou sortir du train, du bus ou du métro.",
  "le quai": "L'endroit dans la gare où tu attends le train, à côté des rails.",
  changer: "Prendre un autre train ou métro pour continuer ton voyage, ou rendre une chose différente.",
  "en face": "Juste devant, de l'autre côté : la banque est en face de la gare.",
  "de rien": "Réponse polie à merci : ce n'est rien, avec plaisir.",
  "un studio": "Un petit appartement avec une seule pièce pour dormir et vivre.",
  "le loyer": "L'argent que tu paies chaque mois pour vivre dans un appartement.",
  "un quartier": "Une partie de la ville, avec ses rues, ses magasins et ses habitants.",
  "un bruit bizarre": "Un son étrange, pas normal, que tu ne comprends pas.",
  "une fuite d'eau": "L'eau sort d'un tuyau cassé et coule où elle ne doit pas couler.",
  "le sol": "La partie en bas de la pièce, sous tes pieds.",
  "une serviette": "Un tissu pour sécher ton corps, tes mains ou la table mouillée.",
  "le propriétaire": "La personne qui possède l'appartement et reçoit ton loyer.",
  "un plombier": "L'homme ou la femme qui répare les tuyaux, l'eau et les toilettes.",
  réparer: "Rendre une chose cassée bonne encore une fois.",
  "le marché": "L'endroit dehors où on achète des fruits, des légumes et de la nourriture.",
  "une odeur": "Ce que ton nez sent : l'odeur du pain, l'odeur des fleurs.",
  "un vendeur": "La personne qui vend des choses dans un magasin ou au marché.",
  découvrir: "Trouver ou connaître une chose nouvelle pour la première fois.",
  "un goût": "Ce que ta bouche sent quand tu manges : sucré, salé, bon, mauvais.",
  magnifique: "Très, très beau, superbe.",
  peser: "Mesurer le poids d'une chose, par exemple un kilo de pommes.",
  gratuit: "Sans payer, pour zéro euro.",
  "en espèces": "Payer avec des billets et des pièces, pas avec la carte.",
  "un pont": "Une construction au-dessus d'une rivière ou d'une route, pour passer de l'autre côté.",
  "se sentir seul": "Avoir le cœur triste parce qu'il n'y a personne avec toi.",
  "un collègue": "Une personne qui travaille avec toi, dans le même endroit.",
  rencontrer: "Voir une personne et parler avec elle, parfois pour la première fois.",
  "un pique-nique": "Un repas dehors, dans un parc, assis sur l'herbe avec des amis.",
  "rire aux éclats": "Rire très fort, avec beaucoup de bruit et de joie.",
  drôle: "Qui fait rire, amusant.",
  "se moquer de": "Rire d'une personne de façon pas gentille, pour la rendre petite.",
  "au contraire": "L'inverse, l'autre côté : ce n'est pas triste, au contraire, c'est joyeux.",
  "un étranger": "Une personne d'un autre pays, ou une personne que tu ne connais pas.",
  "ressembler à": "Avoir le même visage ou la même forme qu'une autre personne ou chose.",
  "oublier ses clés": "Partir sans ses clés, et ne plus pouvoir ouvrir la porte.",
  dehors: "À l'extérieur, pas dans la maison : il fait froid dehors.",
  "un serrurier": "La personne qui répare les serrures et ouvre les portes fermées.",
  "au lieu de": "À la place de : au lieu de rester, il part.",
  "devenir tout rouge": "Le visage devient rouge parce que tu es gêné ou timide.",
  "l'apprentissage": "Le temps et le travail pour apprendre une chose nouvelle.",
  "une phrase de secours": "Une phrase simple qui t'aide dans un moment difficile, comme un outil de secours.",
  "je débute": "Je commence seulement, je suis nouveau dans cette chose.",
  "une catastrophe": "Un très gros problème, une chose terrible qui arrive.",
  "une médaille": "Un petit objet rond en métal que tu reçois quand tu gagnes.",
  mystérieuse: "Étrange et secrète, on ne comprend pas tout, on veut savoir plus.",
  "une surprise": "Une chose que tu n'attends pas, souvent joyeuse.",
  "avoir confiance en": "Croire qu'une personne est honnête et va bien faire les choses.",
  "une vieille carte": "Une carte ancienne, pas nouvelle, qui montre les rues et les chemins.",
  "à l'envers": "Dans le mauvais sens : le haut en bas, le devant derrière.",
  "se perdre": "Ne plus connaître le chemin, ne pas savoir où tu es.",
  cachée: "Qu'on ne voit pas, mise dans un endroit secret.",
  incroyable: "Très étonnant, difficile à croire, énorme.",
  "un cadeau": "Une chose que tu donnes à une personne pour lui faire plaisir.",
};
