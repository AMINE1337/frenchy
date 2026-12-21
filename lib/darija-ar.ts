/**
 * Darija in Arabic letters.
 *
 * Authored Darija in the data files is Arabizi (Latin + digits: 3=ع 7=ح 9=ق…).
 * The learner reads Arabic script far more easily, so every Darija string is
 * converted at display time. French words embedded in a Darija explanation
 * stay in Latin letters (they are the thing being learned); everything else
 * becomes Arabic. Search/storage keep the original Arabizi — this is a
 * presentation layer only.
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
    "hier demain aujourd avant apres toujours souvent chaque " +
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
    "quantite intensite politesse articles pronoms possessifs demonstratifs relatifs"
  ).split(/\s+/),
);

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function isFrenchWord(raw: string): boolean {
  const w = stripAccents(raw.toLowerCase()).replace(/['’]$/, "");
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
    const tail = WORDS[apos[2]] ?? (isFrenchWord(apos[2]) ? apos[2] : phonetic(apos[2]));
    return head + tail;
  }
  if (WORDS[lower]) return WORDS[lower];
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
  text = text.replace(/\b(?:Mon, ma, mes|ton, ta, tes|son, sa, ses|notre, nos|votre, vos|leur, leurs)\b/g, (m) => {
    keeps.push(m);
    return `\uE000${keeps.length - 1}\uE001`;
  }).replace(/«kount kan\.\.\.»/g, "«كنت كن...»");
  // split keeping separators; words may contain digits/apostrophes/accents
  const converted = text.replace(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)*/g, (m) => {
    // pure number or level code (A1, B2, 60s handled below)
    if (/^\d+$/.test(m)) return m;
    if (/^[A-C][12]$/.test(m)) return m;
    return convertWord(m);
  });
  return converted.replace(/\uE000(\d+)\uE001/g, (_, i) => keeps[Number(i)] ?? "");
}

/** True when the string contains Arabic script. */
export function hasArabic(text: string): boolean {
  return /[؀-ۿ]/.test(text);
}
