/**
 * Oral French: contractions, reductions, polite slang, expressions and connectors,
 * plus ready-to-use chunks. Written guides only — no audio.
 * `written` = standard/written form, `oral` = how it is really said.
 * register: "amis" = friends only, "neutre" = everyday, "attention" = use with care.
 */
export type OralSection = "contractions" | "reductions" | "argot" | "expressions" | "connecteurs";
export type OralRegister = "amis" | "neutre" | "attention";
export type ChunkGroup =
  | "demander" | "accepter" | "refuser" | "excuses" | "clarifier" | "politesse" | "quotidien";

export interface OralEntry {
  id: string;
  section: OralSection;
  written: string;
  oral: string;
  darija: string;
  english: string;
  register: OralRegister;
  noteDarija: string;
  noteEn: string;
}

export interface Chunk {
  id: string;
  group: ChunkGroup;
  fr: string;
  darija: string;
  english: string;
}

export const oralEntries: OralEntry[] = [
  { id: "chuis", section: "contractions", written: "je suis", oral: "chuis / j'suis", darija: "ana (koun)", english: "I am", register: "amis", noteDarija: "F l'oral, je suis katwelli chuis. Ktibha je suis f les documents.", noteEn: "In speech je suis becomes chuis. Write je suis in documents." },
  { id: "tes", section: "contractions", written: "tu es", oral: "t'es", darija: "nta / nti (koun)", english: "you are", register: "amis", noteDarija: "Tu es kat9sar l t'es m3a shab.", noteEn: "Tu es shortens to t'es with friends." },
  { id: "tas", section: "contractions", written: "tu as", oral: "t'as", darija: "3ndek", english: "you have", register: "amis", noteDarija: "Tu as → t'as: T'as vu ? = wach chefti?", noteEn: "Tu as → t'as: T'as vu ? = did you see?" },
  { id: "jte", section: "contractions", written: "je te", oral: "j'te", darija: "ana ... lik", english: "I ... you", register: "amis", noteDarija: "Je te dis → j'te dis: kangol lik.", noteEn: "Je te dis → j'te dis: I'm telling you." },
  { id: "ya", section: "contractions", written: "il y a", oral: "y a", darija: "kayn / kayna", english: "there is / there are", register: "neutre", noteDarija: "Il y a katwelli y a f l'oral, w hta f lhadra l3adiya.", noteEn: "Il y a becomes y a in speech, even in everyday talk." },
  { id: "chais-pas", section: "contractions", written: "je ne sais pas", oral: "chais pas", darija: "ma 3reftch", english: "I don't know", register: "amis", noteDarija: "Je ne sais pas katdghlet l chais pas. Ma tktebhach f examen.", noteEn: "Je ne sais pas compresses to chais pas. Don't write it in an exam." },
  { id: "chuis-pas", section: "contractions", written: "je ne suis pas", oral: "chuis pas", darija: "ana machi", english: "I am not", register: "amis", noteDarija: "Ne kayt7iyed w je suis katwelli chuis: chuis pas fatigué.", noteEn: "Ne drops and je suis becomes chuis: chuis pas fatigué." },
  { id: "jvais", section: "contractions", written: "je vais", oral: "j'vais", darija: "ghadi nmchi", english: "I'm going", register: "amis", noteDarija: "Je vais → j'vais, surtout qbel infinitif: j'vais manger.", noteEn: "Je vais → j'vais, especially before an infinitive: j'vais manger." },
  { id: "faut", section: "contractions", written: "il faut", oral: "faut", darija: "khass / darouri", english: "it is necessary / must", register: "neutre", noteDarija: "Il faut → faut: Faut partir = khassna nmchiw.", noteEn: "Il faut → faut: Faut partir = we have to leave." },
  { id: "tveux", section: "contractions", written: "tu veux", oral: "t'veux", darija: "wach bghiti", english: "do you want", register: "amis", noteDarija: "T'veux katban f les messages w l'oral sari3, machi f ktaba rasmiya.", noteEn: "T'veux appears in texts and fast speech, not in formal writing." },
  { id: "jpeux-pas", section: "contractions", written: "je ne peux pas", oral: "j'peux pas", darija: "ma n9derch", english: "I can't", register: "amis", noteDarija: "Je ne peux pas → j'peux pas: ne kayt7iyed dima f l'oral.", noteEn: "Je ne peux pas → j'peux pas: ne almost always drops in speech." },
  { id: "a-plus", section: "contractions", written: "à plus tard", oral: "à plus", darija: "nchoufek men ba3d", english: "see you later", register: "amis", noteDarija: "À plus tard kat9sar l à plus m3a shab.", noteEn: "À plus tard shortens to à plus with friends." },
  { id: "tas-vu", section: "contractions", written: "tu as vu", oral: "t'as vu", darija: "wach chefti", english: "did you see", register: "amis", noteDarija: "T'as vu ? soual kaytsta3mel bzaf f lhadra.", noteEn: "T'as vu ? is a very common spoken question." },
  { id: "cest-pas", section: "contractions", written: "ce n'est pas", oral: "c'est pas", darija: "machi / ma kaynch", english: "it is not", register: "amis", noteDarija: "Ce n'est pas → c'est pas: ne kayt7iyed.", noteEn: "Ce n'est pas → c'est pas: ne drops." },
  { id: "je-sais-pas", section: "reductions", written: "je ne sais pas", oral: "je sais pas", darija: "ma 3reftch", english: "I don't know", register: "neutre", noteDarija: "F l'oral, ne kayt7iyed w kayba9a ghir pas.", noteEn: "In speech, ne drops and only pas remains." },
  { id: "je-peux-pas-r", section: "reductions", written: "je ne peux pas", oral: "je peux pas", darija: "ma n9derch", english: "I can't", register: "neutre", noteDarija: "Nafs l9a3ida: pas bohda katkaffi f l'oral.", noteEn: "Same rule: pas alone is enough in speech." },
  { id: "jai-pas", section: "reductions", written: "je n'ai pas", oral: "j'ai pas", darija: "ma 3ndich", english: "I don't have", register: "amis", noteDarija: "J'ai pas d'argent = ma 3ndi flouss.", noteEn: "J'ai pas d'argent = I have no money." },
  { id: "il-est-pas-la", section: "reductions", written: "il n'est pas là", oral: "il est pas là", darija: "ma kaynch hna", english: "he is not here", register: "amis", noteDarija: "Ne kayt7iyed hta m3a il est.", noteEn: "Ne drops with il est too." },
  { id: "je-veux-pas", section: "reductions", written: "je ne veux pas", oral: "je veux pas", darija: "ma bghitch", english: "I don't want", register: "amis", noteDarija: "Je veux pas = ma bghitch, b tari9a 3adiya f l'oral.", noteEn: "Je veux pas = I don't want, normal in speech." },
  { id: "ya-pas", section: "reductions", written: "il n'y a pas", oral: "y a pas", darija: "ma kaynch", english: "there is not", register: "amis", noteDarija: "Y a pas de problème = ma kayn mochkil.", noteEn: "Y a pas de problème = no problem." },
  { id: "je-comprends-pas", section: "reductions", written: "je ne comprends pas", oral: "je comprends pas", darija: "ma fhemtch", english: "I don't understand", register: "neutre", noteDarija: "Kelma mohima: golha bla khawf melli ma tfhemch.", noteEn: "An important phrase: say it without fear when you don't understand." },
  { id: "tu-viens-pas", section: "reductions", written: "tu ne viens pas ?", oral: "tu viens pas ?", darija: "wach ma ghadi tjich?", english: "aren't you coming?", register: "amis", noteDarija: "Soual b intonation, bla est-ce que w bla ne.", noteEn: "A question by intonation, without est-ce que or ne." },
  { id: "on-y-va-pas", section: "reductions", written: "on n'y va pas", oral: "on y va pas", darija: "ma ghadi nmchiwch", english: "we're not going", register: "amis", noteDarija: "On + verbe + pas: tari9a oral sahla.", noteEn: "On + verb + pas: an easy spoken pattern." },
  { id: "ptit", section: "reductions", written: "petit", oral: "p'tit", darija: "sghir", english: "small / little", register: "amis", noteDarija: "Petit kaywelli p'tit f l'oral sari3: un p'tit café.", noteEn: "Petit becomes p'tit in fast speech: un p'tit café." },
  { id: "boulot", section: "argot", written: "le travail", oral: "le boulot", darija: "lkhedma", english: "work / job", register: "amis", noteDarija: "Boulot = travail f l'oral. F entretien, gol travail.", noteEn: "Boulot = work in speech. In an interview, say travail." },
  { id: "bosser", section: "argot", written: "travailler", oral: "bosser", darija: "khdem", english: "to work", register: "amis", noteDarija: "Bosser = travailler m3a shab.", noteEn: "Bosser = to work, with friends." },
  { id: "fric", section: "argot", written: "l'argent", oral: "le fric", darija: "lflouss", english: "money", register: "attention", noteDarija: "Fric argot: ma tgolouch l patron wla f la banque.", noteEn: "Fric is slang: don't say it to a boss or at the bank." },
  { id: "pote", section: "argot", written: "un ami", oral: "un pote", darija: "sahbi", english: "a friend / mate", register: "amis", noteDarija: "Pote = ami, kelma dyal shab.", noteEn: "Pote = friend, a word between friends." },
  { id: "truc", section: "argot", written: "une chose", oral: "un truc", darija: "chi haja", english: "a thing / stuff", register: "amis", noteDarija: "Truc melli ma 3reftch smiya dyal chi haja.", noteEn: "Truc when you don't know the name of something." },
  { id: "machin", section: "argot", written: "une chose (nom oublié)", oral: "un machin", darija: "dak chi / hadak", english: "a thingy", register: "amis", noteDarija: "Machin bhal truc, l chi haja nsiti smiyetha.", noteEn: "Machin is like truc, for something whose name you forgot." },
  { id: "galere", section: "argot", written: "une difficulté", oral: "une galère", darija: "mochkil / tamara", english: "a hassle / struggle", register: "amis", noteDarija: "Galère = situation s3iba: C'est la galère.", noteEn: "Galère = a tough situation: C'est la galère." },
  { id: "ouf", section: "argot", written: "fou / incroyable", oral: "ouf", darija: "majnoun / ma ytsedde9ch", english: "crazy / amazing", register: "amis", noteDarija: "Ouf howa fou m9loub (verlan): C'est ouf !", noteEn: "Ouf is fou reversed (verlan): C'est ouf !" },
  { id: "kiffer", section: "argot", written: "aimer beaucoup", oral: "kiffer", darija: "hbb bzaf / 3jebni bzaf", english: "to really like / love", register: "amis", noteDarija: "Je kiffe = 3jebni bzaf. Argot dyal chabab.", noteEn: "Je kiffe = I really like it. Youth slang." },
  { id: "grave", section: "argot", written: "très / vraiment", oral: "grave", darija: "bzaf / b ssah", english: "very / seriously", register: "amis", noteDarija: "Grave bien = zwin bzaf. Ghir m3a shab.", noteEn: "Grave bien = really good. Only with friends." },
  { id: "carrement", section: "argot", written: "complètement / vraiment", oral: "carrément", darija: "b dabt / b ssah", english: "totally / absolutely", register: "amis", noteDarija: "Carrément ! = ah, b ssah! Jawab dyal mouwafa9a 9wiya.", noteEn: "Carrément ! = yes, totally! A strong agreement." },
  { id: "nickel", section: "argot", written: "parfait", oral: "nickel", darija: "mzyan bzaf / parfait", english: "perfect / great", register: "amis", noteDarija: "Nickel = parfait: C'est nickel.", noteEn: "Nickel = perfect: C'est nickel." },
  { id: "ca-marche", section: "argot", written: "d'accord / ça fonctionne", oral: "ça marche", darija: "wakha / khdam", english: "okay / that works", register: "neutre", noteDarija: "Ça marche = d'accord, wla chi haja khdama.", noteEn: "Ça marche = okay, or something works." },
  { id: "tinquiete", section: "argot", written: "ne t'inquiète pas", oral: "t'inquiète", darija: "ma tkhaffch", english: "don't worry", register: "amis", noteDarija: "T'inquiète = ne t'inquiète pas, m3a tu ghir.", noteEn: "T'inquiète = don't worry, only with tu." },
  { id: "sympa", section: "argot", written: "sympathique", oral: "sympa", darija: "zwin / latif", english: "nice / friendly", register: "neutre", noteDarija: "Sympa = sympathique, kaytsta3mel hta f lhadra l3adiya.", noteEn: "Sympa = nice, used in everyday talk too." },
  { id: "resto", section: "argot", written: "le restaurant", oral: "le resto", darija: "restaurant", english: "restaurant", register: "neutre", noteDarija: "Resto 9sar dyal restaurant.", noteEn: "Resto is short for restaurant." },
  { id: "aprem", section: "argot", written: "l'après-midi", oral: "l'aprèm", darija: "l3chiya / ba3d dohr", english: "afternoon", register: "amis", noteDarija: "Aprèm = après-midi f l'oral.", noteEn: "Aprèm = afternoon in speech." },
  { id: "dispo", section: "argot", written: "disponible", oral: "dispo", darija: "khawi / disponible", english: "available / free", register: "amis", noteDarija: "T'es dispo demain ? = wach nta khawi ghdda?", noteEn: "T'es dispo demain ? = are you free tomorrow?" },
  { id: "ca-me-va", section: "expressions", written: "cela me convient", oral: "ça me va", darija: "wakha, mnasbni", english: "that works for me", register: "neutre", noteDarija: "Ça me va = ana mwafe9, lwa9t mnasbni.", noteEn: "Ça me va = I agree, the time suits me." },
  { id: "pas-de-souci", section: "expressions", written: "il n'y a pas de problème", oral: "pas de souci", darija: "ma kayn mochkil", english: "no worries", register: "neutre", noteDarija: "Pas de souci jawab poli w 3adi.", noteEn: "Pas de souci is a polite, everyday reply." },
  { id: "du-coup-exp", section: "expressions", written: "donc / alors", oral: "du coup", darija: "donc / b sabab had chi", english: "so / as a result", register: "neutre", noteDarija: "Du coup kaytsta3mel bzaf f l'oral bach trabet joj afkar.", noteEn: "Du coup is used a lot in speech to link two ideas." },
  { id: "en-fait-exp", section: "expressions", written: "en réalité", oral: "en fait", darija: "f lha9i9a", english: "actually / in fact", register: "neutre", noteDarija: "En fait bach tssahhah wla tzid ma3louma.", noteEn: "En fait corrects or adds information." },
  { id: "bref-exp", section: "expressions", written: "en résumé", oral: "bref", darija: "b ikhtissar", english: "in short / anyway", register: "neutre", noteDarija: "Bref bach tsali lhadra w tgol lkholassa.", noteEn: "Bref ends a story with the summary." },
  { id: "au-fait", section: "expressions", written: "à propos", oral: "au fait", darija: "b lmonasaba", english: "by the way", register: "neutre", noteDarija: "Au fait bach tbdel lmawdo3.", noteEn: "Au fait changes the topic." },
  { id: "ben", section: "expressions", written: "eh bien", oral: "ben", darija: "iwa / safi", english: "well…", register: "amis", noteDarija: "Ben kelma dyal tafkir qbel jawab: Ben, je sais pas.", noteEn: "Ben is a thinking word before answering: Ben, je sais pas." },
  { id: "quand-meme-exp", section: "expressions", written: "malgré tout", oral: "quand même", darija: "wakha hakdak", english: "still / anyway", register: "neutre", noteDarija: "Quand même = wakha hakdak: C'est cher quand même.", noteEn: "Quand même = still: C'est cher quand même." },
  { id: "nimporte-quoi", section: "expressions", written: "des bêtises", oral: "n'importe quoi", darija: "ay haja / hdra khawya", english: "nonsense / anything", register: "attention", noteDarija: "N'importe quoi ymken ykoun 9assah: sta3mlo b hadar.", noteEn: "N'importe quoi can sound harsh: use it carefully." },
  { id: "laisse-tomber", section: "expressions", written: "oublie cela", oral: "laisse tomber", darija: "khalli 3lik / nssa", english: "forget it / drop it", register: "amis", noteDarija: "Laisse tomber = nssa lmawdo3.", noteEn: "Laisse tomber = forget the subject." },
  { id: "ca-y-est", section: "expressions", written: "c'est fait / c'est prêt", oral: "ça y est", darija: "safi, salina / wjed", english: "that's it / done", register: "neutre", noteDarija: "Ça y est = salina wla wjedna.", noteEn: "Ça y est = done, or we're ready." },
  { id: "tant-pis", section: "expressions", written: "c'est dommage, on accepte", oral: "tant pis", darija: "ma chi mochkil, n9blou", english: "too bad / never mind", register: "neutre", noteDarija: "Tant pis melli chi haja ma mchatsh mzyan w n9blouha.", noteEn: "Tant pis when something goes wrong and we accept it." },
  { id: "tant-mieux", section: "expressions", written: "c'est une bonne chose", oral: "tant mieux", darija: "ahsan / mzyan", english: "so much the better / good", register: "neutre", noteDarija: "Tant mieux l3aks dyal tant pis: khbar zwin.", noteEn: "Tant mieux is the opposite of tant pis: good news." },
  { id: "parce-que", section: "connecteurs", written: "parce que", oral: "parce que", darija: "hit / b sabab", english: "because", register: "neutre", noteDarija: "Parce que kayjawb 3la pourquoi.", noteEn: "Parce que answers pourquoi." },
  { id: "du-coup", section: "connecteurs", written: "donc", oral: "du coup", darija: "donc", english: "so", register: "neutre", noteDarija: "Du coup = donc f l'oral.", noteEn: "Du coup = donc in speech." },
  { id: "en-fait", section: "connecteurs", written: "en fait", oral: "en fait", darija: "f lha9i9a", english: "actually", register: "neutre", noteDarija: "En fait bach tssahhah fikra.", noteEn: "En fait corrects an idea." },
  { id: "bref", section: "connecteurs", written: "bref", oral: "bref", darija: "b ikhtissar", english: "in short", register: "neutre", noteDarija: "Bref l lkholassa.", noteEn: "Bref for the summary." },
  { id: "donc", section: "connecteurs", written: "donc", oral: "donc", darija: "donc / idan", english: "so / therefore", register: "neutre", noteDarija: "Donc l natija.", noteEn: "Donc for the result." },
  { id: "alors", section: "connecteurs", written: "alors", oral: "alors", darija: "idan / iwa", english: "so / then", register: "neutre", noteDarija: "Alors bach tbda soual wla natija: Alors, tu viens ?", noteEn: "Alors starts a question or a result: Alors, tu viens ?" },
  { id: "mais", section: "connecteurs", written: "mais", oral: "mais", darija: "walakin", english: "but", register: "neutre", noteDarija: "Mais l tana9od.", noteEn: "Mais for contrast." },
  { id: "quand-meme", section: "connecteurs", written: "quand même", oral: "quand même", darija: "wakha hakdak", english: "still / anyway", register: "neutre", noteDarija: "Quand même = wakha hakdak.", noteEn: "Quand même = still, anyway." },
  { id: "dabord", section: "connecteurs", written: "d'abord", oral: "d'abord", darija: "lawal", english: "first", register: "neutre", noteDarija: "D'abord, ensuite, enfin: tartib dyal lafkar.", noteEn: "D'abord, ensuite, enfin: ordering ideas." },
  { id: "ensuite", section: "connecteurs", written: "ensuite", oral: "ensuite", darija: "men ba3d", english: "then / next", register: "neutre", noteDarija: "Ensuite ba3d d'abord.", noteEn: "Ensuite comes after d'abord." },
  { id: "enfin", section: "connecteurs", written: "enfin", oral: "enfin", darija: "f lakher", english: "finally", register: "neutre", noteDarija: "Enfin l lakher, wla l irtiyah: Enfin !", noteEn: "Enfin for the end, or relief: Enfin !" },
  { id: "par-exemple", section: "connecteurs", written: "par exemple", oral: "par exemple", darija: "matalan", english: "for example", register: "neutre", noteDarija: "Par exemple bach t3ti mital.", noteEn: "Par exemple gives an example." },
  { id: "en-plus", section: "connecteurs", written: "en plus", oral: "en plus", darija: "zid 3la had chi", english: "in addition / besides", register: "neutre", noteDarija: "En plus bach tzid fikra.", noteEn: "En plus adds an idea." },
  { id: "par-contre", section: "connecteurs", written: "par contre", oral: "par contre", darija: "b l3aks", english: "on the other hand", register: "neutre", noteDarija: "Par contre l mo9arana w tana9od.", noteEn: "Par contre for contrast." },
];

export const chunks: Chunk[] = [
  { id: "chunk-01", group: "demander", fr: "Tu peux répéter ?", darija: "wach ymken t3awed?", english: "Can you repeat?" },
  { id: "chunk-02", group: "demander", fr: "Vous pouvez m'aider ?", darija: "wach ymken t3awenni? (b ihtiram)", english: "Can you help me? (polite)" },
  { id: "chunk-03", group: "demander", fr: "Je voudrais un café, s'il vous plaît.", darija: "bghit 9ahwa, 3afak", english: "I would like a coffee, please." },
  { id: "chunk-04", group: "demander", fr: "C'est combien ?", darija: "chhal taman?", english: "How much is it?" },
  { id: "chunk-05", group: "demander", fr: "Où sont les toilettes ?", darija: "fin kaynin les toilettes?", english: "Where are the toilets?" },
  { id: "chunk-06", group: "demander", fr: "Je cherche la gare.", darija: "kan9elleb 3la la gare", english: "I'm looking for the station." },
  { id: "chunk-07", group: "demander", fr: "Vous avez du pain ?", darija: "wach 3ndkom lkhoubz?", english: "Do you have bread?" },
  { id: "chunk-08", group: "demander", fr: "On se retrouve où ?", darija: "fin ghadi ntla9aw?", english: "Where shall we meet?" },
  { id: "chunk-09", group: "demander", fr: "À quelle heure ?", darija: "m3a chhal?", english: "At what time?" },
  { id: "chunk-10", group: "demander", fr: "Tu peux m'envoyer l'adresse ?", darija: "wach ymken tsifet liya l'adresse?", english: "Can you send me the address?" },
  { id: "chunk-11", group: "accepter", fr: "Ça marche pour moi.", darija: "wakha, mnasbni", english: "That works for me." },
  { id: "chunk-12", group: "accepter", fr: "Avec plaisir !", darija: "b kol farah!", english: "With pleasure!" },
  { id: "chunk-13", group: "accepter", fr: "D'accord, à demain.", darija: "wakha, nchoufek ghdda", english: "Okay, see you tomorrow." },
  { id: "chunk-14", group: "accepter", fr: "Oui, volontiers.", darija: "ah, b kol farah", english: "Yes, gladly." },
  { id: "chunk-15", group: "accepter", fr: "Ça me va.", darija: "wakha, ana mwafe9", english: "That suits me." },
  { id: "chunk-16", group: "accepter", fr: "Bien sûr !", darija: "b tabi3at lhal!", english: "Of course!" },
  { id: "chunk-17", group: "accepter", fr: "On y va !", darija: "yallah nmchiw!", english: "Let's go!" },
  { id: "chunk-18", group: "refuser", fr: "Désolé, je peux pas.", darija: "smah liya, ma n9derch", english: "Sorry, I can't." },
  { id: "chunk-19", group: "refuser", fr: "Je suis occupé aujourd'hui.", darija: "ana mchghoul lyoum", english: "I'm busy today." },
  { id: "chunk-20", group: "refuser", fr: "Peut-être une autre fois.", darija: "ymken merra okhra", english: "Maybe another time." },
  { id: "chunk-21", group: "refuser", fr: "Non merci, ça va.", darija: "la choukran, safi", english: "No thanks, I'm fine." },
  { id: "chunk-22", group: "refuser", fr: "Je préfère rester à la maison.", darija: "kanfaddel nb9a f ddar", english: "I prefer to stay home." },
  { id: "chunk-23", group: "refuser", fr: "C'est trop cher pour moi.", darija: "ghali bzaf 3liya", english: "It's too expensive for me." },
  { id: "chunk-24", group: "refuser", fr: "Je ne suis pas disponible.", darija: "ma ana disponiblech", english: "I'm not available." },
  { id: "chunk-25", group: "excuses", fr: "Pardon, je suis en retard.", darija: "smah liya, ana m3attel", english: "Sorry, I'm late." },
  { id: "chunk-26", group: "excuses", fr: "Désolé pour le retard.", darija: "smah liya 3la taekhir", english: "Sorry for the delay." },
  { id: "chunk-27", group: "excuses", fr: "Excusez-moi, je me suis trompé.", darija: "smah liya, ghlatt", english: "Excuse me, I made a mistake." },
  { id: "chunk-28", group: "excuses", fr: "Pardon, je n'ai pas entendu.", darija: "smah liya, ma sma3tch", english: "Sorry, I didn't hear." },
  { id: "chunk-29", group: "excuses", fr: "Je suis désolé, c'est ma faute.", darija: "ana asif, lghalat dyali", english: "I'm sorry, it's my fault." },
  { id: "chunk-30", group: "excuses", fr: "Excusez-moi de vous déranger.", darija: "smah liya 3la liz3aj", english: "Sorry to bother you." },
  { id: "chunk-31", group: "excuses", fr: "Pardon, je passais par là.", darija: "smah liya, kent dayz mn hna", english: "Sorry, I was just passing by." },
  { id: "chunk-32", group: "clarifier", fr: "Ça veut dire quoi ?", darija: "chnou kay3ni had chi?", english: "What does that mean?" },
  { id: "chunk-33", group: "clarifier", fr: "Je comprends pas.", darija: "ma fhemtch", english: "I don't understand." },
  { id: "chunk-34", group: "clarifier", fr: "Plus lentement, s'il te plaît.", darija: "b chwiya kter, 3afak", english: "More slowly, please." },
  { id: "chunk-35", group: "clarifier", fr: "Tu peux répéter plus lentement ?", darija: "wach ymken t3awed b chwiya?", english: "Can you repeat more slowly?" },
  { id: "chunk-36", group: "clarifier", fr: "Comment on dit ça en français ?", darija: "kifach kangolou had chi b lfrancais?", english: "How do you say that in French?" },
  { id: "chunk-37", group: "clarifier", fr: "C'est-à-dire ?", darija: "ya3ni chnou?", english: "Meaning? / That is to say?" },
  { id: "chunk-38", group: "clarifier", fr: "Je parle un peu français.", darija: "kanhder chouia b lfrancais", english: "I speak a little French." },
  { id: "chunk-39", group: "clarifier", fr: "Vous pouvez écrire le mot ?", darija: "wach ymken tkteb lkelma?", english: "Can you write the word?" },
  { id: "chunk-40", group: "politesse", fr: "Bonjour, comment allez-vous ?", darija: "salam, kif dayr? (b ihtiram)", english: "Hello, how are you? (polite)" },
  { id: "chunk-41", group: "politesse", fr: "Merci beaucoup !", darija: "choukran bzaf!", english: "Thank you very much!" },
  { id: "chunk-42", group: "politesse", fr: "De rien, avec plaisir.", darija: "bla jmil, b kol farah", english: "You're welcome, with pleasure." },
  { id: "chunk-43", group: "politesse", fr: "S'il vous plaît, merci.", darija: "3afak, choukran", english: "Please, thank you." },
  { id: "chunk-44", group: "politesse", fr: "Bonne journée !", darija: "nharek mzyan!", english: "Have a good day!" },
  { id: "chunk-45", group: "politesse", fr: "Enchanté !", darija: "mtcharfin!", english: "Nice to meet you!" },
  { id: "chunk-46", group: "politesse", fr: "À bientôt !", darija: "nchoufek 9rib!", english: "See you soon!" },
  { id: "chunk-47", group: "quotidien", fr: "Je suis perdu.", darija: "ana telfan / daye3", english: "I'm lost." },
  { id: "chunk-48", group: "quotidien", fr: "J'ai un problème.", darija: "3ndi mochkil", english: "I have a problem." },
  { id: "chunk-49", group: "quotidien", fr: "Je cherche du travail.", darija: "kan9elleb 3la khedma", english: "I'm looking for work." },
  { id: "chunk-50", group: "quotidien", fr: "J'habite à Paris.", darija: "saken f Paris", english: "I live in Paris." },
  { id: "chunk-51", group: "quotidien", fr: "Je suis fatigué aujourd'hui.", darija: "ana 3yan lyoum", english: "I'm tired today." },
  { id: "chunk-52", group: "quotidien", fr: "Il fait froid aujourd'hui.", darija: "lbard lyoum", english: "It's cold today." },
  { id: "chunk-53", group: "quotidien", fr: "Je vais au marché.", darija: "ghadi l souk", english: "I'm going to the market." },
  { id: "chunk-54", group: "quotidien", fr: "On mange ensemble ?", darija: "wach naklou bjoujna?", english: "Shall we eat together?" },
  { id: "chunk-55", group: "quotidien", fr: "Tu habites où ?", darija: "fin saken?", english: "Where do you live?" },
  { id: "chunk-56", group: "quotidien", fr: "Je te rappelle plus tard.", darija: "ghadi n3awed n3iyet lik men ba3d", english: "I'll call you back later." },
];

export type OralQuizQuestion = {
  prompt: string;
  promptKind: "oral" | "written";
  options: string[];
  answer: string;
  explanationDarija: string;
  explanationEn: string;
};

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Quiz in both directions: oral → written and written → oral.
 * Entries whose written and oral forms are identical are skipped.
 * Pass a seeded rng for deterministic output in tests.
 */
export function generateOralQuiz(
  count: number,
  rng: () => number = Math.random,
): OralQuizQuestion[] {
  const pool = oralEntries.filter((e) => e.written !== e.oral);
  const questions: OralQuizQuestion[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (questions.length < count && guard < count * 50 + 50) {
    guard++;
    const entry = pool[Math.floor(rng() * pool.length)];
    const promptKind: "oral" | "written" = rng() < 0.5 ? "oral" : "written";
    const key = `${entry.id}:${promptKind}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const answer = promptKind === "oral" ? entry.written : entry.oral;
    const distractors = shuffle(
      [
        ...new Set(
          pool
            .filter((e) => e.id !== entry.id)
            .map((e) => (promptKind === "oral" ? e.written : e.oral))
            .filter((text) => text !== answer),
        ),
      ],
      rng,
    ).slice(0, 3);
    questions.push({
      prompt: promptKind === "oral" ? entry.oral : entry.written,
      promptKind,
      options: shuffle([answer, ...distractors], rng),
      answer,
      explanationDarija: entry.noteDarija,
      explanationEn: entry.noteEn,
    });
  }
  return questions;
}
