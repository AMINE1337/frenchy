import { personalize } from "./identity";

/**
 * Darija in Arabic letters.
 *
 * Authored Darija in the data files is Arabizi (Latin + digits: 3=ع 7=ح 9=ق…).
 * The learner reads Arabic script far more easily, so every Darija string is
 * converted at display time. Darija explanations/UI must be pure Darija:
 * French loanwords used as explanation (entretien, niveau, verbe, oral…)
 * are replaced with Darija equivalents. French stays Latin ONLY when it is
 * the thing being learned: quoted phrases, example sentences, headwords.
 * Search/storage keep the original Arabizi — presentation layer only.
 */

/** Whole-word overrides: common Darija whose spelling is not purely phonetic. */
const WORDS: Record<string, string> = {
  // pronouns / people
  ana: "أنا", nta: "نتا", nti: "نتي", howa: "هو", hiya: "هي", hna: "حنا",
  ntoma: "نتوما", homa: "هما", chkoun: "شكون", chkun: "شكون", sahbi: "صاحبي",
  sahbti: "صاحبتي", shabbi: "صحابي", shabbek: "صحابك", sahbek: "صاحبك",
  walidina: "والدينا", wladna: "ولادنا", wladhom: "ولادهم", weld: "ولد",
  bent: "بنت", rajol: "راجل", mra: "مرا", nass: "الناس", nas: "الناس",
  // question / connector words
  chno: "شنو", chnou: "شنو", achno: "أشنو", ach: "آش", kifach: "كيفاش",
  kifax: "كيفاش", "3lach": "علاش", fin: "فين", imta: "إمتى", ch7al: "شحال",
  chhal: "شحال", wach: "واش", wla: "ولا", wlla: "ولا", ola: "ولا",
  walakin: "ولكن", hit: "حيت", hitach: "حيتاش", bach: "باش", ila: "إلا",
  mli: "ملي", men: "من", mn: "من", l: "ل", f: "في", fi: "في", "3la": "على",
  m3a: "مع", bla: "بلا", ghir: "غير", bhal: "بحال", b7al: "بحال",
  hakda: "هاكدا", haka: "هاكا", hakka: "هاكا", daba: "دابا", db: "دابا",
  ghadda: "غدا", gheda: "غدا", lyom: "اليوم", lyoum: "اليوم",
  lbareh: "البارح", lbare7: "البارح", hadi: "هادي", hada: "هادا",
  hadou: "هادو", had: "هاد", dak: "داك", dik: "ديك", hadak: "هداك",
  // verbs / auxiliaries
  bghit: "بغيت", bgha: "بغا", bghiti: "بغيتي", kayn: "كاين", kayna: "كاينة",
  kaynin: "كاينين", makaynch: "ماكاينش", ma: "ما", machi: "ماشي",
  ghadi: "غادي", khass: "خاص", khassek: "خاصك", khassha: "خاصها",
  khasshom: "خاصهم", khassni: "خاصني", ymken: "يمكن", y9der: "يقدر",
  t9der: "تقدر", n9der: "نقدر", t9dar: "تقدر", "3ref": "عرف", kan3ref: "كنعرف",
  kat3ref: "كتعرف", kay3ref: "كيعرف", fhemt: "فهمت", kayfhem: "كيفهم",
  gol: "قول", tgol: "تقول", katgol: "كتقول", kaygol: "كيقول", kangol: "كنقول",
  kangolo: "كنقولو", katgolo: "كتقولو", kaygolo: "كيقولو", golt: "قلت",
  kteb: "كتب", katkteb: "كتكتب", kaykteb: "كيكتب", ktebha: "كتبها",
  "9ra": "قرا", kat9ra: "كتقرا", kay9ra: "كيقرا", n9ra: "نقرا", t9ra: "تقرا",
  sma3: "سمع", chouf: "شوف", tchouf: "تشوف", kaychouf: "كيشوف",
  sir: "سير", rje3: "رجع", yrje3: "يرجع", ja: "جا", mcha: "مشا",
  khedma: "خدمة", khdma: "خدمة", kankhdem: "كنخدم", katkhdem: "كتخدم",
  kaykhdem: "كيخدم", khdem: "خدم", kount: "كنت", kounti: "كنتي", kan: "كان",
  kanet: "كانت", kanou: "كانو", bdit: "بديت", salit: "ساليت", sala: "سالا",
  salina: "سالينا", tsali: "تسالي", ghadiw: "غاديين", bghina: "بغينا",
  // everyday nouns / adjectives
  kelma: "كلمة", kalemat: "كلمات", kalimat: "كلمات", jomla: "جملة",
  jomal: "جمل", lkalemat: "الكلمات", lkelma: "الكلمة", ljomla: "الجملة",
  lfransawiya: "الفرنساوية", lfrançais: "الفرنسية", darija: "الدارجة",
  lmaghrib: "المغرب", maghrib: "المغرب", l7ayat: "الحياة", hyat: "حياة",
  nhar: "نهار", lil: "ليل", sbah: "صباح", "3chiya": "عشية", wa9t: "وقت",
  sa3a: "ساعة", da9i9a: "دقيقة", bzaf: "بزاف", chwiya: "شوية", chwia: "شوية",
  kamel: "كامل", kamlin: "كاملين", kol: "كل", koul: "كل", kolchi: "كلشي",
  koulchi: "كلشي", wahed: "واحد", wa7ed: "واحد", wa7da: "وحدة",
  jouj: "جوج", tlata: "تلاتة", reb3a: "ربعة", khamsa: "خمسة",
  s7i7: "صحيح", ghalat: "غلط", lghalat: "الغلط", sahla: "ساهلة",
  sahel: "ساهل", s3ib: "صعيب", mzyan: "مزيان", zwin: "زوين", kbir: "كبير",
  sghir: "صغير", jdid: "جديد", jdida: "جديدة", jdad: "جداد", "9dim": "قديم",
  dyal: "ديال", dyali: "ديالي", dyalek: "ديالك", dyalo: "ديالو",
  dyalha: "ديالها", dyalna: "ديالنا", dyalkom: "ديالكم", dyalhom: "ديالهم",
  moraja3a: "مراجعة", lmoraja3a: "المراجعة", tamrin: "تمرين",
  tamarin: "تمارين", doros: "دروس", dars: "درس", so2al: "سؤال",
  as2ila: "أسئلة", jawab: "جواب", ljawab: "الجواب", ljawb: "الجواب",
  ma3na: "معنى", lma3na: "المعنى", kat3ni: "كتعني", kay3ni: "كيعني",
  kay3niw: "كيعنيو", kay3niou: "كيعنيو", t3ni: "تعني",
  // screenshot / lesson vocabulary
  kaytbeddel: "كيتبدل", kaytbeddlou: "كيتبدلو", kaytbedlou: "كيتبدلو",
  kaytbeddelou: "كيتبدلو", tbeddel: "تبدل", hsab: "حساب", ba3dhom: "بعدهم",
  ba3d: "بعد", "9bel": "قبل", lwel: "الأول", lwla: "الأولى", tani: "تاني",
  akhir: "آخر", lakher: "الآخر", awal: "أول", bhalhom: "بحالهم",
  kaytsta3mlou: "كيستعملو", kaytsta3mel: "كيستعمل", tsta3mel: "تستعمل",
  l7ayt: "الحيط", war9a: "ورقة", sout: "صوت", "3ali": "عالي",
  tbe3: "طبع", vitesse: "السرعة", plan: "الخطة", lplan: "الخطة",
  iyam: "أيام", ayam: "أيام", simana: "سيمانة", chhar: "شهر",
  t3allem: "تعلم", nt3allem: "نتعلم", kayt3allem: "كيتعلم", t3allmou: "تعلمو",
  kayt3allmou: "كيتعلمو", "7fed": "حفظ", "7fedhom": "حفظهم", t7afdou: "تحفظو",
  t7afdat: "تحفظات", l7ifd: "الحفظ", nsiti: "نسيتي", kaynsa: "كينسا",
  li: "اللي", lli: "اللي", lyawmiya: "اليومية", lyawmi: "اليومي",
  "l3ada": "العادة", ljo: "الجو", kat3raf: "كتعرف", kan3raf2: "كنعرف",
  ysawlek: "يسولك", ysawel: "يسول", walo: "والو", b: "ب", w: "و",
  hadou2: "هادو", homa2: "هما", lfikra: "الفكرة", fikra: "فكرة",
  khassek2: "خاصك", tchedha: "تشدها", lmalik: "المالك", malik: "مالك",
  kaywelliw: "كيوليو", kaywelli: "كيولي", katwelli: "كتولي",
  qbel: "قبل",
  // misc common
  yallah: "يلاه", bravo: "برافو", choukran: "شكرا", salam: "سلام",
  ah: "آه", la: "لا", iyeh: "إيه", safi: "صافي", wakha: "واخا",
  daba2: "دابا", mazal: "مازال", ba9i: "باقي", deja: "ديجا",
  dima: "ديما", abadan: "أبدا", marra: "مرة", marrat: "مرات",
  hna2: "هنا", temma: "تما", lfo9: "الفوق", lteht: "التحت",
  ldakhel: "الداخل", lbarra: "البرا", "9rib": "قريب", b3id: "بعيد",
  bzerba: "بزربة", bchwiya: "بشوية", bchwia: "بشوية", m3aya: "معايا",
  m3ak: "معاك", m3ah: "معاه", m3aha: "معاها", bo7dek: "بوحدك",
  bo7do: "بوحدو", rask: "راسك", rassek: "راسك", "9alb": "قلب",
  "l'oral": "الشفوي", loral: "الشفوي", "l'écrit": "المكتوب",
  ch7al2: "شحال", asel: "الأصل", aselha: "أصلها", l7a9i9a: "الحقيقة",
  ha9i9a: "حقيقة", wa9i3: "واقع", lwa9i3: "الواقع",
  entretien2: "المقابلة", recruteur2: "المسؤول على التوظيف",
  mohadatat: "محادثات", mohadata: "محادثة", af3al: "أفعال", sifat: "صفات",
  taqaddom: "تقدم", injazat: "إنجازات", di99a: "دقة", tahaddi: "تحدي",
  msadod: "مسدود", kammel: "كمل", bda: "بدا", bdaw: "بداو", nbdaw: "نبداو",
  t2akked: "تأكد", "9alleb": "قلب", msa7: "مسح", "3awed": "عاود", l3ab: "لعب",
  dor: "دور", dyalek2: "ديالك", a7sen: "أحسن", horriya: "حرية",
  tferrej: "تفرج", categories2: "الأصناف",
  nos: "نص", tajriba: "تجربة", da3fin: "ضعاف", jawabatek: "جواباتك",
  smitak: "سميتك", smitek: "سميتك", rakkez: "ركز", maktoub: "مكتوب",
  sift: "صيفط", lih: "ليه", liha: "ليها", lik: "ليك", liya: "ليا",
  lmessage: "الرسالة", sah: "صح", bsah: "بصح", tri9: "طريق", tri9ek: "طريقك", tri9i: "طريقي",
  khtar: "اختار", khtarti: "اخترتي", lhyat: "الحياة",
  hder: "هضر", tehder: "تهضر", nehder: "نهضر", kayhder: "كيهضر",
  wasaf: "وصف", nwasaf: "نوصف", twasaf: "توصف", familti: "عائلتي",
  sahlin: "ساهلين", tafasil: "تفاصيل", btafasil: "بتفاصيل",
  tajribti: "تجربتي", tajriba2: "تجربة", khisal: "خصال", tari9a: "طريقة",
  "9der": "قدر", n9der2: "نقدر", ymken2: "يمكن", mosta9bal: "المستقبل",
  lmosta9bal: "المستقبل", projets2: "مشاريع", routin: "الروتين",
  jadwal: "جدول", simana2: "سيمانة", sakan: "السكن", bank: "البنك",
  moshkil: "مشكل", mouchkil: "مشكل", tahwil: "التحويل", ghalat2: "غلط",
  sihha: "الصحة", wasfa: "وصفة", tbib: "الطبيب", voyage2: "السفر",
  mahatta: "المحطة", retard2: "التأخير", tran: "القطار", train2: "القطار",
  araa: "الآراء", sahlin2: "ساهلين", n9aren: "نقارن", jouj2: "جوج",
  hwayej: "حوايج", ngol: "نقول", ahsen: "أحسن", "3lach2": "علاش",
  aham: "أهم", hadaf: "هدف", ahdaf: "أهداف", khtarna: "اخترنا",
};

/** French words that stay in Latin letters inside Darija explanations. */
const FRENCH_KEEP = new Set(
  (
    "je tu il elle on nous vous ils elles me te se lui leur eux moi toi " +
    "le la les un une des du de au aux en dans sur sous chez pour avec sans " +
    "est sont suis es sommes etes ont ai as a avons avez " +
    "mon ma mes ton ta tes son sa ses notre nos votre vos leurs " +
    "ce cet cette ces qui que quoi dont ou quand comment pourquoi " +
    "pas plus tres bien mal aussi mais donc alors parce comme si " +
    "hier demain aujourd aujourd'hui avant apres toujours souvent chaque " +
    "masculin feminin pluriel singulier verbe verbes nom adjectif adjectifs " +
    "pronom pronoms article articles temps present passe futur imparfait " +
    "conditionnel subjonctif infinitif conjugaison grammaire phrase phrases " +
    "mot mots lettre lettres son sons oral ecrit lecture " +
    "francais france paris marocain " +
    "bonjour merci oui non pardon excusez " +
    "etre avoir aller faire pouvoir vouloir devoir savoir venir " +
    "manger travailler parler regarder ecouter lire ecrire dire voir " +
    "maison voiture livre amis ecole histoire telephone cle " +
    "petit grande grand nouveau belle beau bon bonne " +
    "travail entretien cv responsable poste cuisine restaurant hotel recruteur experience decor astuce proprio planning manager diplome " +
    "disponible experience semaine jour jours heure heures matin soir nuit " +
    "famille familles groupe groupes exemple exemples regle regles " +
    "question questions reponse reponses exercice exercices lecon lecons " +
    "premier premiere deuxieme dernier derniere autre autres meme " +
    "tout tous toute toutes rien quelque quelques " +
    "voyelle voyelles consonne consonnes syllabe accent liaison " +
    "negation affirmation interrogation sujet objet complement " +
    "auxiliaire participe passe compose simple " +
    "plan flash vitesse top niveau niveaux categorie categories " +
    "contractions reductions fillers reactions accord argot verlan expressions connecteurs " +
    "quantite intensite politesse articles pronoms possessifs demonstratifs relatifs " +
    "passer fini minuit adresse merci beaucoup journee revoir plait excusez pardon accord semaine cette matin soir " +
    "titre lundi mardi mercredi jeudi vendredi samedi dimanche janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre " +
    "travaille travaillent parle parles parlent mange manges mangent regarde regardes ecoute habite habites connais connait sais sait veux veut finis finit pars part dors dort lis lit ecris ecrit"
  ).split(/\s+/),
);


/**
 * French (or English) words used as EXPLANATION inside Darija text, replaced
 * with pure Darija. Keys are accent-stripped lowercase. The French being
 * taught (quoted phrases, example sentences with a pronoun/verb, headword
 * lists like «Mon, ma, mes») is protected before this dictionary applies.
 */
const FRENCH_IN_DARIJA: Record<string, string> = {
  // job / daily life
  entretien: "مقابلة الخدمة", entretiens: "مقابلات الخدمة",
  cv: "السيرة الذاتية",
  recruteur: "مسؤول التوظيف", recruteuse: "مسؤولة التوظيف",
  responsable: "المسؤول", responsables: "المسؤولين",
  mission: "مهمة", missions: "مهام",
  agence: "وكالة", agences: "وكالات",
  niveau: "مستوى", niveaux: "مستويات",
  metier: "مهنة", metiers: "مهن",
  disponible: "متاح", disponibles: "متاحين", disponibilite: "التفرغ",
  experience: "تجربة", experiences: "تجارب",
  nettoyage: "التنظيف",
  poste: "منصب", postes: "مناصب",
  plongeur: "غاسل الماعن",
  preparateur: "محضر", commandes: "الطلبات", commande: "طلب",
  interim: "الخدمة المؤقتة",
  lingerie: "قسم الغسيل",
  comptoir: "طاولة البيع",
  patisserie: "محل الحلويات",
  livreur: "الموصل", livraison: "التوصيل",
  polyvalent: "متعدد المهام", equipier: "عامل",
  hotel: "فندق", restaurant: "مطعم", cuisine: "كوزينة", cafe: "قهوة",
  equipe: "فريق", manager: "المدير", planning: "جدول الخدمة",
  proprio: "مول الدار", collegue: "زميل في الخدمة", collegues: "زملاء في الخدمة",
  salaire: "الخلاص", horaires: "التوقيت", horaire: "التوقيت",
  transport: "المواصلات", transports: "المواصلات",
  telephone: "هاتف", ville: "مدينة", travail: "خدمة",
  semaine: "سيمانة", journee: "نهار", matin: "صباح", soir: "عشية", nuit: "ليل",
  heure: "ساعة", heures: "ساعات", jour: "نهار", jours: "أيام",
  client: "زبون", clients: "زبناء", chef: "الشاف",
  machine: "ماكينة", machines: "ماكينات", caisse: "الصندوق",
  vitrine: "واجهة", vitrines: "الواجهات", colis: "طرد", rayon: "قسم",
  stock: "المخزون", inventaire: "الجرد",
  document: "وثيقة", documents: "وثائق", passeport: "جواز السفر",
  visa: "التأشيرة", sejour: "الإقامة", adresse: "عنوان",
  email: "الإيميل", site: "الموقع", application: "التطبيق", compte: "حساب",
  banque: "البنك", virement: "التحويل", loyer: "الكرا", caution: "الضمان",
  medecin: "طبيب", pharmacie: "الصيدلية", magasin: "محل", marche: "السوق",
  gare: "المحطة", boulangerie: "المخبزة", supermarche: "السوق الكبير",
  entrepot: "المستودع", bureau: "المكتب",
  diplome: "شهادة", certificat: "شهادة", examen: "امتحان",
  universite: "الجامعة", etudiant: "طالب", professeur: "أستاذ",
  // grammar / learning terms
  verbe: "فعل", verbes: "أفعال",
  adjectif: "صفة", adjectifs: "صفات",
  pronom: "ضمير", pronoms: "ضمائر",
  article: "أداة", articles: "أدوات",
  nom: "اسم", noms: "أسماء",
  phrase: "جملة", phrases: "جمل",
  mot: "كلمة", mots: "كلمات",
  lettre: "حرف", lettres: "حروف",
  sons: "أصوات",
  voyelle: "حرف متحرك", voyelles: "حروف متحركة",
  consonne: "حرف ساكن", consonnes: "حروف ساكنة",
  syllabe: "مقطع", syllabes: "مقاطع", accent: "علامة",
  liaison: "الربط", liaisons: "الربط بين الكلمات",
  negation: "النفي", masculin: "مذكر", feminin: "مؤنث",
  pluriel: "جمع", singulier: "مفرد",
  present: "الحاضر", passe: "الماضي", futur: "المستقبل",
  imparfait: "الماضي ديال العادة",
  conditionnel: "صيغة الشرط", subjonctif: "الصيغة الخاصة",
  infinitif: "المصدر", conjugaison: "التصريف", grammaire: "القواعد",
  temps: "الأزمنة", accord: "المطابقة", auxiliaire: "فعل مساعد",
  sujet: "موضوع", objet: "مفعول به", complement: "تتمة",
  argot: "كلام الزنقة", verlan: "الكلام المقلوب",
  expression: "عبارة", expressions: "عبارات",
  connecteur: "رابط", connecteurs: "روابط",
  contraction: "اختصار", contractions: "اختصارات",
  reduction: "تقصير", reductions: "تقصير الكلمات",
  fillers: "كلمات الحشو", reaction: "رد فعل", reactions: "ردود فعل",
  quantite: "الكمية", politesse: "الأدب",
  categorie: "صنف", categories: "أصناف",
  groupe: "مجموعة", groupes: "مجموعات",
  famille: "عائلة", familles: "عائلات",
  session: "حصة", sessions: "حصص",
  exemple: "مثال", exemples: "أمثلة",
  regle: "قاعدة", regles: "قواعد",
  exercice: "تمرين", exercices: "تمارين",
  lecon: "درس", lecons: "دروس",
  question: "سؤال", questions: "أسئلة",
  reponse: "جواب", reponses: "أجوبة",
  histoire: "قصة", histoires: "قصص",
  conversation: "محادثة", conversations: "محادثات",
  oral: "الشفوي", ecrit: "المكتوب", lecture: "القراءة",
  francais: "الفرنسية", francaise: "الفرنسية",
  message: "رسالة", messages: "رسائل",
  guide: "دليل", structure: "البنية", erreurs: "أخطاء", erreur: "غلط",
  choix: "اختيار", option: "اختيار", options: "اختيارات",
  flash: "بطاقات", chunk: "مقطع", chunks: "مقاطع",
  due: "للمراجعة", revision: "مراجعة", revisions: "مراجعات",
  dialogue: "حوار", dialogues: "حوارات",
  vocabulaire: "الكلمات", prononciation: "النطق",
  comprehension: "الفهم", production: "الإنتاج",
  objectif: "هدف", objectifs: "أهداف", defi: "تحدي",
  parcours: "الطريق", etape: "خطوة", etapes: "خطوات",
  depart: "البداية", arrivee: "الوصول",
  automatiquement: "تلقائيا", directement: "مباشرة", vraiment: "بصح",
  accents: "العلامات", carte: "بطاقة", donc: "إذن", attention: "انتبه",
  formule: "صيغة", role: "دور", personnes: "الأشخاص", personne: "شخص",
  contrat: "العقد", participe: "صيغة الماضي", irreguliers: "الشاذة",
  irregulier: "شاذ", reflechis: "منعكسة", adverbe: "حال", adverbes: "أحوال",
  mail: "إيميل", pro: "مهني", facile: "ساهل", difficile: "صعيب", normal: "عادي",
  pendant: "pendant",
  intensite: "القوة", desaccord: "الاختلاف", natifs: "الناطقين الأصليين",
  natif: "الناطق الأصلي", patron: "المدير", patrons: "المديرين",
  jamais: "أبدا", toujours2: "ديما", fillers2: "كلمات التفكير",
  reductions2: "تقصير الكلمات", salutations: "التحيات", excuses: "الاعتذار",
  clarifier: "التوضيح", quotidien: "اليومية", urgence: "الحالات المستعجلة",
  sentiments: "المشاعر", opinions: "الآراء", association: "الجمعية",
  sante: "الصحة", logement: "السكن", courses: "التقضية",
  remercier: "الشكر", amis: "الأصحاب", raconter: "الحكاية",
  chunks2: "جمل جاهزة", phrasebook: "العبارات الجاهزة",
  rencontre: "لقاء", administration: "الإدارة", proprietaire: "مول الدار",
  vendeur: "البائع", vendeuse: "البائعة", papiers: "الوثائق", qualites: "الخصال",
  naturel: "طبيعي", intonation: "نغمة الصوت", inversion: "قلب الترتيب",
  embauche: "التوظيف", routine: "الروتين", calendrier: "التقويم",
  internet: "الإنترنت", transport2: "المواصلات", shopping: "التقضية",
  sport: "الرياضة", resto: "المطعم", appartement: "شقة", ordonnance: "وصفة الطبيب",
  virement2: "التحويل", bloque: "محبوس", frais: "المصاريف", declaration: "تصريح",
  perte: "الضياع", commissariat: "مركز الشرطة", coiffeur: "الحلاق", mairie: "البلدية",
  patterns: "الأنماط", comparatif: "المقارنة", superlatif: "الأفضلية",
  possessifs: "كلمات الملكية", demonstratifs: "كلمات الإشارة", relatifs: "كلمات الربط",
  modaux: "أفعال القدرة والوجوب", progressif: "الجاري", recent: "القريب",
  imperatif: "صيغة الأمر", prepositions: "حروف الجر", lieu: "المكان",
  futur2: "المستقبل", proche: "القريب", simple2: "البسيط",
  associer: "الربط", defis: "تحديات", niveaux2: "مستويات",
  doucement: "بشوية", lentement: "بشوية", vite: "بالزربة", deja2: "ديجا",
  profession: "مهنة", professions: "مهن", professionnel: "مهني",
  professionnelle: "مهنية", professionnels: "مهنيين",
  symptomes: "الأعراض", symptome: "عرض",
  etudes: "الدراسة", etude: "دراسة", cours: "دروس",
  simple: "بسيط", simples: "بسيطة",
  projet: "مشروع", projets: "مشاريع",
  formation: "التكوين",
  service: "خدمة", client2: "زبون",
  housekeeping: "تنظيف الغرف", chambres: "الغرف", chambre: "غرفة",
  magasin2: "محل", logistique: "اللوجستيك", livraison2: "التوصيل",
  tech: "التقنية", dev: "البرمجة", examen2: "امتحان",
  rencontrer: "rencontrer",
  nationalites: "الجنسيات", voisins: "الجيران",
  pieces: "البيوت", meubles: "الأثاث", courses2: "التقضية", boissons: "المشروبات",
  commande2: "الطلب", billet: "التذكرة", directions: "الاتجاهات",
  instructions: "التعليمات", outils: "الأدوات", securite: "السلامة",
  urgence2: "الحالات المستعجلة", corps: "الجسم", douleur: "الألم",
  loisirs: "الهوايات", meteo: "الجو", invitations: "الدعوات",
  admin: "الإدارة", prefecture: "المحافظة", weekend: "نهاية الأسبوع",
  plans: "الخطط", ambiance: "الأجواء", evenements: "الأحداث",
  changements: "التغييرات", shifts: "المناوبات", repos: "الراحة",
  charges: "المصاريف", facture: "الفاتورة", fuite: "التسرب",
  reparation: "الإصلاح", medicaments: "الأدوية", medical: "طبي",
  voyages: "السفر", retard: "التأخير", correspondance: "التبديل",
  abonnement: "الاشتراك", controle: "المراقبة",
  preferences: "التفضيلات", gouts: "الأذواق", approfondi: "معمق",
  nuance: "الدقة", rapports: "التقارير", synthese: "الخلاصة",
  argumenter: "النقاش", precision: "الدقة", ecrit2: "الكتابة",
  boulangerie2: "المخبزة", routine2: "الروتين", planning2: "جدول الخدمة",
  logement2: "السكن", banque2: "البنك", sante2: "الصحة",
  transport3: "المواصلات", cafe2: "القهوة", merci2: "شكرا",
  competences: "الكفاءات", responsabilites: "المسؤوليات", resultats: "النتائج",
  reclamation: "الشكاية", solution: "الحل", delai: "الأجل", delais: "الآجال",
  hypotheses: "الافتراضات", rapporte: "المنقول", debat: "النقاش",
  clauses: "البنود", dossier: "الملف", reunion: "الاجتماع",
  argument: "الحجة", argumentation: "الحجاج", concession: "التنازل",
  conclusion: "الخلاصة", these: "الأطروحة", negocier: "التفاوض",
  negociation: "التفاوض", compromis: "الحل الوسط", conditions: "الشروط",
  augmentation: "الزيادة", concordance: "التوافق", recit: "الحكاية",
  presentation: "العرض", nominalisation: "التحويل لاسم", decision: "القرار",
  societe: "المجتمع", droits: "الحقوق", publics: "العمومية",
  les: "", des: "",
  merci: "شكرا", lpasse: "الماضي", sale: "سالي", registres: "أساليب الهضرة", officiel: "رسمي",
};

/** Multi-word French explanation phrases -> pure Darija (longest first). */
const PHRASES_IN_DARIJA: [RegExp, string][] = [
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])doros dyal oral(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "دروس الهضرة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])lwa9t f l'oral(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الوقت في الهضرة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])passé composé(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الماضي المركب"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])passe compose(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الماضي المركب"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])participe passé(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "صيغة الماضي"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])participe passe(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "صيغة الماضي"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])français facile(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "فرنسية ساهلة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])francais facile(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "فرنسية ساهلة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])français oral(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الفرنسية الشفوية"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])titre de séjour(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "بطاقة الإقامة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])carte de séjour(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "بطاقة الإقامة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])préparateur de commandes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "محضر الطلبات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])aide de cuisine(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "مساعد في الكوزينة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])mise en place(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "التحضير"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])équipier de nuit(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "عامل الليل"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])arrêt de travail(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "شهادة التوقف على الخدمة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])lettre recommandée(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "رسالة مضمونة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])mot de passe(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "كلمة السر"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les lettres muettes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الحروف الصامتة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])lettres muettes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الحروف الصامتة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])voyelles nasales(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأصوات الأنفية"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])b les sons(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "بالأصوات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les sons(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأصوات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les liaisons(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الربط بين الكلمات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les lettres(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الحروف"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les verbes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأفعال"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les mots(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الكلمات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les phrases(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الجمل"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les questions(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأسئلة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les articles(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأدوات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les pronoms(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الضمائر"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les adjectifs(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الصفات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les catégories(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأصناف"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les categories(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأصناف"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les groupes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "المجموعات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les familles(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "العائلات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les exemples(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأمثلة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les règles(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "القواعد"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les exercices(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "التمارين"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les leçons(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الدروس"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les voyelles(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الحروف المتحركة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les consonnes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الحروف الساكنة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les connecteurs(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الروابط"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les expressions(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "العبارات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les contractions(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الاختصارات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les réactions(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "ردود الفعل"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les heures(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الساعات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les jours(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأيام"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les commandes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الطلبات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les vitrines(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الواجهات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])la caisse(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الصندوق"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])la plonge(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "غسيل الماعن"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])le linge(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "البياضات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])l['’]oral(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الشفوي"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])l['’]écrit(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "المكتوب"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])week-end(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "نهاية الأسبوع"],
  [/machi tu(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "ماشي صيغة الأصحاب"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])rendez-vous(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "موعد"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])lettre de motivation(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "رسالة التحفيز"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les accents(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "العلامات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les quantités(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الكميات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les super-verbes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأفعال القوية"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])déclaration de perte(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "تصريح بالضياع"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])entretien d'embauche(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "مقابلة الخدمة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])carte des sons(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "بطاقة الأصوات"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])pas sûr(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "ماشي متأكد"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])verbes réfléchis(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "أفعال منعكسة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les personnes(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الأشخاص"],
  [/\bb vous(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "بصيغة الاحترام"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les Français(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الفرنسيين"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les francais(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الفرنسيين"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])les natifs(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الناطقين الأصليين"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])accord w désaccord(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الاتفاق والاختلاف"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])accord et désaccord(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الاتفاق والاختلاف"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])quantité w intensité(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الكمية والقوة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])quantité et intensité(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الكمية والقوة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])connecteurs oraux(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "روابط الهضرة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])argot poli(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "كلمات الشارع المهذبة"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])futur simple(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "المستقبل البسيط"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])futur proche(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "المستقبل القريب"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])expérience professionnelle(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "التجربة المهنية"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])experience professionnelle(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "التجربة المهنية"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])service client(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "خدمة الزبناء"],
  [/(?<![A-Za-zÀ-ÖØ-öø-ÿ])vie quotidienne(?![A-Za-zÀ-ÖØ-öø-ÿ])/gi, "الحياة اليومية"],
];

function frenchInDarija(raw: string): string | null {
  if (raw === "VOUS") return "صيغة الاحترام";
  if (raw === "EN") return "الإنجليزية";
  if (raw === "SRS") return "المراجعة المتباعدة";
  const key = stripAccents(raw.toLowerCase()).replace(/['’]$/, "");
  return FRENCH_IN_DARIJA[key] ?? null;
}

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function isFrenchWord(raw: string): boolean {
  const lower = raw.toLowerCase();
  if (lower === "aujourd'hui" || lower === "aujourd’hui") return true;
  const w = stripAccents(lower).replace(/['’]$/, "");
  if (/[éèêëàâäîïôöùûüçÿœæ]/.test(raw.toLowerCase())) return true;
  if (FRENCH_KEEP.has(w)) return true;
  // typical French endings that are not Darija
  if (/(tion|sion|ment|ette|euse|eaux|aux|oir|oire|age|isme|iste)$/.test(w) && w.length > 5) return true;
  return false;
}

/** Phonetic Arabizi -> Arabic for one word (already lowercased, no punctuation). */
function phonetic(word: string): string {
  let w = word;
  // article / preposition prefixes written attached: lkelma, l7ayat, f l...
  let prefix = "";
  if (/^l[a-z0-9]/.test(w) && w.length > 3 && !/^(la|li|lo|lu)/.test(w)) {
    prefix = "ال";
    w = w.slice(1);
  }
  let out = "";
  let i = 0;
  const push = (s: string) => { if (out.slice(-1) !== s || s.length > 1) out += s; };
  while (i < w.length) {
    const rest = w.slice(i);
    const two = rest.slice(0, 2);
    const three = rest.slice(0, 3);
    if (three === "eau") { push("و"); i += 3; continue; }
    if (two === "ch") { push("ش"); i += 2; continue; }
    if (two === "kh") { push("خ"); i += 2; continue; }
    if (two === "gh") { push("غ"); i += 2; continue; }
    if (two === "dh") { push("ذ"); i += 2; continue; }
    if (two === "th") { push("ث"); i += 2; continue; }
    if (two === "dj") { push("ج"); i += 2; continue; }
    if (two === "ou") { push("و"); i += 2; continue; }
    if (two === "oi") { push("وا"); i += 2; continue; }
    if (two === "ai" || two === "ei" || two === "ay") { push("اي"); i += 2; continue; }
    if (two === "au") { push("و"); i += 2; continue; }
    if (two === "eu") { push("و"); i += 2; continue; }
    if (two === "qu") { push("ك"); i += 2; continue; }
    if (two === "ph") { push("ف"); i += 2; continue; }
    if (two === "gn") { push("ني"); i += 2; continue; }
    if (two === "ill") { push("ي"); i += 3; continue; }
    const c = w[i];
    const last = i === w.length - 1;
    switch (c) {
      case "3": push("ع"); break;
      case "7": push("ح"); break;
      case "9": push("ق"); break;
      case "5": push("خ"); break;
      case "8": push("غ"); break;
      case "6": push("ط"); break;
      case "2": push(i === 0 ? "أ" : "ء"); break;
      case "a": push(i === 0 ? "ا" : "ا"); break;
      case "e": if (!last) push(i === 0 ? "إ" : ""); break; // short e mostly unwritten
      case "i": case "y": push("ي"); break;
      case "o": case "u": push("و"); break;
      case "b": push("ب"); break;
      case "c": push(/[ei]/.test(w[i + 1] ?? "") ? "س" : "ك"); break;
      case "d": push("د"); break;
      case "f": case "v": push("ف"); break;
      case "g": push("گ"); break;
      case "h": push("ه"); break;
      case "j": push("ج"); break;
      case "k": case "q": push("ك"); break;
      case "l": push("ل"); break;
      case "m": push("م"); break;
      case "n": push("ن"); break;
      case "p": push("ب"); break;
      case "r": push("ر"); break;
      case "s": push("س"); break;
      case "t": push("ت"); break;
      case "w": push("و"); break;
      case "x": push("كس"); break;
      case "z": push("ز"); break;
      case "'": case "’": break;
      default: push(c);
    }
    i += 1;
  }
  // tidy: initial اا, trailing weak letters
  out = out.replace(/^اا/, "ا").replace(/يي/g, "ي").replace(/وو/g, "و");
  return prefix + out;
}

function convertWord(raw: string): string {
  if (!raw) return raw;
  if (/[؀-ۿ]/.test(raw)) return raw; // already Arabic
  const lower = raw.toLowerCase();
  // apostrophe prefixes: l'kelma, d'..., f'...
  const apos = lower.match(/^([a-z])['’](.+)$/);
  if (apos && ["l", "d", "f", "b"].includes(apos[1])) {
    const head = apos[1] === "l" ? "ال" : apos[1] === "f" ? "في " : apos[1] === "b" ? "ب" : "ديال ";
    const tail = frenchInDarija(apos[2]) ?? WORDS[apos[2]] ?? (isFrenchWord(apos[2]) ? apos[2] : phonetic(apos[2]));
    return head + tail;
  }
  if (WORDS[lower]) return WORDS[lower];
  const pure = frenchInDarija(raw);
  if (pure !== null) return pure;
  if (isFrenchWord(raw)) return raw;
  if (/^\d+$/.test(raw)) return raw; // numbers stay
  return phonetic(lower);
}

/**
 * Convert a Darija (Arabizi) string to Arabic script.
 * French words and numbers stay Latin; punctuation/emoji preserved.
 */
export function darijaAr(text: string): string {
  if (!text) return text;
  const keeps: string[] = [];
  const protect = (m: string) => {
    keeps.push(m);
    return `\uE000${keeps.length - 1}\uE001`;
  };
  // Quoted French being taught stays French; quoted Darija still converts.
  text = text.replace(/«([^»]+)»|“([^”]+)”/g, (m, a, b) => {
    const inner: string = a ?? b ?? "";
    const words = inner.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+/g) ?? [];
    const frenchish = words.length > 0; // quoted Latin = taught example, keep as-is
    const arabizi = /\b(kay\w*|kat\w*|dyal\w*|bach|bzaf|chno|kifach|bghit|khass\w*|ghadi|machi|daba|hadi|hada)\b/i.test(inner) || /[379][a-z]|[a-z][379]\b/i.test(inner);
    return frenchish && !arabizi ? protect(m) : m;
  });
  // Taught French time markers stay French even inside a Darija title.
  text = text.replace(/\b(?:Avant(?:, chaque jour)?|Hier|Aujourd['’]hui|Demain)\b/g, protect);
  text = text.replace(/\b(?:bonne journée|au revoir|s['’]il vous plaît|merci beaucoup|excusez-moi|est-ce que|il faut|en revanche|par conséquent|d['’]accord|bonne chance|à bientôt)\b/gi, protect);
  text = text.replace(/\b(?:Mon, ma, mes|ton, ta, tes|son, sa, ses|notre, nos|votre, vos|leur, leurs)\b/g, protect)
    .replace(/«kount kan\.\.\.»/g, "«كنت كن...»");
  // Example sentences: a run of 3+ French words containing a pronoun or a
  // conjugated auxiliary is French being taught, not explanation — protect it.
  const PRONOUN_AUX = new Set("je tu il elle on nous vous ils elles me te se lui leur moi toi votre vos est sont suis es sommes etes ai as a avons avez ont vais vas va allons allez vont veux veut voulez peux peut pouvez dois doit devez envoyez passez demandez montrez regardez ecoutez repetez appelez venez j'ai j'habite c'est d'accord s'il".split(" "));
  const wordRe = /[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)*/g;
  const tokens: { word: string; start: number; end: number; french: boolean }[] = [];
  let tm: RegExpExecArray | null;
  while ((tm = wordRe.exec(text))) {
    const w = tm[0];
    const full = stripAccents(w.toLowerCase());
    const key = full.replace(/['’].*$/, "");
    tokens.push({ word: w, start: tm.index, end: tm.index + w.length, french: isFrenchWord(w) || !!frenchInDarija(w) || PRONOUN_AUX.has(key) || PRONOUN_AUX.has(full) || /^[jldns]['’]/.test(full) });
  }
  const protectedSpans: [number, number][] = [];
  let run: typeof tokens = [];
  const flush = () => {
    if (run.length >= 3 && run.some((t) => { const f = stripAccents(t.word.toLowerCase()); return PRONOUN_AUX.has(f) || PRONOUN_AUX.has(f.replace(/['’].*$/, "")); })) {
      const IMPERATIVE = new Set("envoyez passez demandez montrez regardez ecoutez repetez appelez venez".split(" "));
      const imp = run.findIndex((t) => IMPERATIVE.has(stripAccents(t.word.toLowerCase())));
      const from = imp > 0 ? run[imp] : run[0];
      protectedSpans.push([from.start, run[run.length - 1].end]);
    }
    run = [];
  };
  for (const t of tokens) {
    if (!t.french) { flush(); continue; }
    if (run.length && !/^[\s,\/·\-]+$/.test(text.slice(run[run.length - 1].end, t.start))) flush();
    run.push(t);
  }
  flush();
  for (const [a, b] of protectedSpans.reverse()) {
    text = text.slice(0, a) + protect(text.slice(a, b)) + text.slice(b);
  }
  // Multi-word explanation phrases -> pure Darija.
  for (const [re, ar] of PHRASES_IN_DARIJA) text = text.replace(re, ar);
  text = text.replace(/\bles\s+(\d+)\s+verbes\b/gi, "$1 أفعال");
  // split keeping separators; words may contain digits/apostrophes/accents
  const converted = text.replace(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)*/g, (m) => {
    // pure number or level code (A1, B2, 60s handled below)
    if (/^\d+$/.test(m)) return m;
    if (/^[A-C][12]$/.test(m)) return m;
    return convertWord(m);
  });
  return personalize(converted.replace(/\uE000(\d+)\uE001/g, (_, i) => keeps[Number(i)] ?? ""));
}

/** True when the string contains Arabic script. */
export function hasArabic(text: string): boolean {
  return /[؀-ۿ]/.test(text);
}
