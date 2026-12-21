// Street features content: situation simulations, quick-reply challenge,
// register map by audience, outside missions, and a basic-to-advanced path.
// French stays French (Latin script). Every Darija field is pure Darija in
// Arabic script: no Latin letters and no French loanwords, so the learner
// always knows which language they are reading.

export type StreetAudience = "boss" | "colleague" | "friend" | "stranger" | "elder";
export type StreetRegisterLevel = "formal" | "safe" | "street";
export type StreetLevel = "A1" | "A2" | "B1";

// ---------------------------------------------------------------------------
// 1) Situation simulations: multi-turn roleplays.
// The other person speaks (npcFr), the learner answers; expectedFr lists the
// accepted answers, hintDarija says what to answer, registerNoteDarija says
// why this form fits this person, wrongRegisterFr shows the form to avoid.
// ---------------------------------------------------------------------------

export interface SimulationStep {
  npcFr: string;
  expectedFr: string[];
  hintDarija: string;
  registerNoteDarija: string;
  wrongRegisterFr?: string;
}

export interface SituationSimulation {
  id: string;
  titleDarija: string;
  settingDarija: string;
  audience: StreetAudience;
  level: StreetLevel;
  goalDarija: string;
  steps: SimulationStep[];
}

const step = (
  npcFr: string,
  expectedFr: string[],
  hintDarija: string,
  registerNoteDarija: string,
  wrongRegisterFr?: string,
): SimulationStep => ({ npcFr, expectedFr, hintDarija, registerNoteDarija, wrongRegisterFr });

export const situationSimulations: SituationSimulation[] = [
  {
    id: "cafe-order",
    titleDarija: "في القهوة",
    settingDarija: "دخلتي لقهوة في الصباح وبغيتي تطلب قهوة وتخلص.",
    audience: "stranger",
    level: "A1",
    goalDarija: "تطلب، تجاوب على الأسئلة، وتخلص بلا ما تتوتر.",
    steps: [
      step(
        "Bonjour, vous désirez ?",
        ["Bonjour, un café, s'il vous plaît.", "Bonjour, je voudrais un café, s'il vous plaît."],
        "سلم وطلب قهوة بهدوء.",
        "مع واحد ما كتعرفوش كنقولو السلام وكلمة من فضلك، ماشي كلام الصحاب.",
        "Salut, un café, vite.",
      ),
      step(
        "Sur place ou à emporter ?",
        ["Sur place, merci.", "Sur place, s'il vous plaît."],
        "قول بلي غادي تشربها هنا، ماشي غادي تديها معاك.",
        "جواب قصير وواضح كافي، وزيد شكرا باش يبقى الكلام زوين.",
      ),
      step(
        "Vous payez comment ?",
        ["Par carte, s'il vous plaît.", "Je paie par carte, merci."],
        "قول بلي غادي تخلص بالبطاقة.",
        "نفس الاحترام حتى في الخلاص، بلا ما تبدل الطريقة.",
        "Par carte, dépêche-toi.",
      ),
      step(
        "Merci, bonne journée !",
        ["Merci, bonne journée à vous aussi.", "Merci beaucoup, au revoir."],
        "شكرو وتمنى ليه نهار زوين حتى هو.",
        "الوداع الزوين كيخلي الباب مفتوح للمرة الجاية.",
      ),
    ],
  },
  {
    id: "kitchen-service",
    titleDarija: "في مطبخ الخدمة",
    settingDarija: "خدام في المطبخ، والزميل ديالك كيسولك على الصحون والكيسان في وقت الزحام.",
    audience: "colleague",
    level: "A2",
    goalDarija: "تجاوب بسرعة وبوضوح بلا ما يوقف الشغل.",
    steps: [
      step(
        "Adam, les assiettes sont prêtes ?",
        ["Oui, elles arrivent tout de suite.", "Oui, je te les apporte maintenant."],
        "قول بلي الصحون واجدين وغادي يوصلو دابا.",
        "مع الزميل كنستعملو صيغة القرب، والجواب القصير هو الأحسن في الزحام.",
        "Oui, monsieur, je vous les apporte immédiatement.",
      ),
      step(
        "Il manque des verres propres !",
        ["Je m'en occupe, deux minutes.", "D'accord, je les lave tout de suite."],
        "قول بلي غادي تتكلف بالكيسان دابا.",
        "بين بلي سمعتي وفهمتي، بلا ما تجاوب بقسوة.",
        "C'est pas mon problème.",
      ),
      step(
        "Tu peux aider pour la mise en place ?",
        ["Bien sûr, je commence par quoi ?", "Oui, dis-moi par quoi je commence."],
        "قبل المساعدة وسول منين تبدا.",
        "السؤال الواضح كيعاون الفريق كامل وكيبين بلي نتا حاضر.",
      ),
      step(
        "Bon travail ce soir, merci.",
        ["Merci, à demain !", "Merci à toi aussi, bonne soirée."],
        "شكرو وقول ليه حتى لغدا.",
        "مع الزملاء الكلام الدافئ القصير هو الطبيعي، ماشي الكلام الرسمي الثقيل.",
      ),
    ],
  },
  {
    id: "hotel-night",
    titleDarija: "في الفندق بالليل",
    settingDarija: "خدام بالليل في فندق، وزبون نزل كيطلب منك شي حاجة ناقصة في الغرفة ديالو.",
    audience: "stranger",
    level: "A2",
    goalDarija: "تسمع الطلب، تطمن الزبون، وتقول ليه إمتى غادي توصل.",
    steps: [
      step(
        "Bonsoir, il n'y a plus de serviettes dans ma chambre.",
        ["Bonsoir, je vous en apporte tout de suite.", "Bonsoir, pardon, je vous en apporte maintenant."],
        "سلم وقول بلي غادي تجيب ليه المناشف دابا.",
        "مع الزبون كنبقاو في صيغة الاحترام من الأول حتى للآخر.",
        "Salut, attends un peu.",
      ),
      step(
        "C'est la chambre deux cent quatorze.",
        ["Très bien, j'arrive dans cinq minutes.", "D'accord, je monte tout de suite."],
        "أكد رقم الغرفة وقول إمتى غادي توصل.",
        "الوقت الواضح كيطمن الزبون وكيبين بلي نتا جدي.",
      ),
      step(
        "Et le petit déjeuner, c'est à quelle heure ?",
        ["De sept heures à dix heures, au rez-de-chaussée.", "C'est de sept heures à dix heures, en bas."],
        "قول ليه وقت الفطور وفين كيكون.",
        "جاوب على السؤال كامل: الوقت والمكان، بلا زيادة.",
      ),
      step(
        "Merci beaucoup.",
        ["Avec plaisir, bonne nuit.", "Je vous en prie, bonne nuit."],
        "جاوب بلي مرحبا بيه وتمنى ليه ليلة زوينة.",
        "هاد الجواب هو الزوين مع الزبناء، ماشي جواب الصحاب القصير.",
        "De rien, salut.",
      ),
    ],
  },
  {
    id: "delivery-door",
    titleDarija: "التوصيل عند الباب",
    settingDarija: "وصلتي طلبية لباب دار، والزبون كيسولك وكيتحقق من الطلب ديالو.",
    audience: "stranger",
    level: "A1",
    goalDarija: "تسلم الطلبية بهدوء وتتحقق إلا كان شي نقص.",
    steps: [
      step(
        "Bonjour, c'est pour la commande ?",
        ["Bonjour, oui, c'est votre commande.", "Bonjour, oui, voici votre commande."],
        "سلم وأكد بلي هادي هي الطلبية ديالو.",
        "السلام أولا، من بعد الجواب، هادي هي الطريقة الزوينة عند الباب.",
        "Ouais, c'est ça, tiens.",
      ),
      step(
        "Vous pouvez la laisser devant la porte ?",
        ["Bien sûr, je la pose ici.", "D'accord, je la laisse devant la porte."],
        "قبل وقول بلي غادي تحطها قدام الباب.",
        "جواب هادئ وواضح كيطمن الزبون على الطلبية ديالو.",
      ),
      step(
        "Il manque une boisson, non ?",
        ["Je vérifie tout de suite, pardon.", "Pardon, je regarde maintenant."],
        "اعتذر وقول بلي غادي تتحقق دابا.",
        "ملي كاين مشكل، الاعتذار والتحقق أحسن من الجدال.",
        "Non, c'est pas vrai.",
      ),
      step(
        "D'accord, merci.",
        ["Merci à vous, bonne soirée !", "Avec plaisir, bonne soirée."],
        "شكرو وتمنى ليه أمسية زوينة.",
        "الوداع المحترم كيخلي صورة زوينة عليك وعلى خدمتك.",
      ),
    ],
  },
  {
    id: "warehouse-boss",
    titleDarija: "في المخزن مع المسؤول",
    settingDarija: "خدام في مخزن، والمسؤول كيسولك على الصناديق وكيطلب منك تبقى شوية زيادة.",
    audience: "boss",
    level: "A2",
    goalDarija: "تجاوب على الشغل بوضوح وتفهم الطلب بلا غلط.",
    steps: [
      step(
        "Tu as fini les cartons du fond ?",
        ["Oui, il ne reste que deux palettes.", "Presque, il reste deux palettes."],
        "قول شنو ساليتي وشنو بقا بالضبط.",
        "المسؤول كيبغي جواب واضح على الشغل، ماشي كلام طويل.",
        "Ouais, c'est bon, t'inquiète.",
      ),
      step(
        "Attention, celui-là est fragile.",
        ["D'accord, je le mets de côté.", "Compris, je fais attention."],
        "قول بلي فهمتي وغادي ترد البال.",
        "كلمة فهمت كتبين بلي سمعتي التحذير وغادي تطبقو.",
      ),
      step(
        "Tu peux rester une heure de plus ?",
        ["Oui, pas de problème, jusqu'à quelle heure ?", "Oui, je peux rester, jusqu'à quelle heure ?"],
        "قبل وسول حتى لأي ساعة غادي تبقى.",
        "القبول مع سؤال على الوقت كيبين الجدية بلا ما تقول نعم على كلشي بلا فهم.",
      ),
      step(
        "Merci, bon courage.",
        ["Merci, à tout à l'heure.", "Merci beaucoup."],
        "شكرو بهدوء وكمل الشغل.",
        "مع المسؤول الشكر القصير المحترم هو المناسب.",
        "Merci, mon pote.",
      ),
    ],
  },
  {
    id: "street-directions",
    titleDarija: "تسول على الطريق في الزنقة",
    settingDarija: "ضيعتي الطريق في مدينة جديدة وبغيتي تسول واحد غريب على المحطة.",
    audience: "stranger",
    level: "A1",
    goalDarija: "تسول بأدب وتأكد بلي فهمتي الطريق.",
    steps: [
      step(
        "Bonjour, vous cherchez quelque chose ?",
        ["Bonjour, excusez-moi, la gare est loin d'ici ?", "Bonjour, pardon, où est la gare, s'il vous plaît ?"],
        "سلم، اعتذر على الإزعاج، وسول على المحطة.",
        "مع الغريب كنبداو بالسلام والاعتذار قبل السؤال.",
        "Salut, la gare, c'est où ?",
      ),
      step(
        "Non, c'est à cinq minutes à pied.",
        ["Je vais tout droit ?", "D'accord, je continue tout droit ?"],
        "تأكد واش غادي تمشي نيشان.",
        "إعادة الاتجاه على شكل سؤال كتأكد الفهم بلا ما تطول.",
      ),
      step(
        "Oui, puis à gauche après le pont.",
        ["Tout droit, puis à gauche, merci beaucoup.", "D'accord, après le pont à gauche, merci."],
        "عاود الطريق بصوت عالي وشكر.",
        "ملي كتعاود الطريق، الغلط كيبان قبل ما تمشي.",
      ),
      step(
        "Vous avez compris ?",
        ["Oui, merci, bonne journée !", "Oui, c'est clair, merci beaucoup."],
        "أكد بلي فهمتي وشكر وتمنى نهار زوين.",
        "الشكر في الآخر كيسد الكلام بأدب مع واحد عاونك.",
      ),
    ],
  },
  {
    id: "phone-recruiter",
    titleDarija: "مكالمة مع اللي غادي يخدمك",
    settingDarija: "عيط ليك واحد على خدمة في المطبخ، وبغيتي تجاوب بثقة وبهدوء.",
    audience: "boss",
    level: "A2",
    goalDarija: "تجاوب على الأسئلة وتأكد بلي نتا واجد تبدا.",
    steps: [
      step(
        "Bonjour, je vous appelle pour le poste en cuisine.",
        ["Bonjour, merci de m'appeler, je suis disponible.", "Bonjour, oui, je vous écoute."],
        "سلم وشكرو على المكالمة وقول بلي نتا موجود.",
        "في الهاتف مع المسؤول، الصوت الهادئ والكلام المحترم كيعطيو صورة جدية.",
        "Salut, ouais, je t'écoute.",
      ),
      step(
        "Vous avez de l'expérience en cuisine ?",
        ["Oui, j'ai travaillé en cuisine et en plonge.", "Oui, j'ai déjà travaillé dans un restaurant."],
        "قول بلي عندك تجربة في المطبخ وغسل الصحون.",
        "جواب قصير بالتجربة الحقيقية أحسن من كلام طويل بلا معنى.",
      ),
      step(
        "Vous pouvez commencer demain matin ?",
        ["Oui, je peux commencer demain matin.", "Oui, demain matin, c'est possible pour moi."],
        "أكد بلي تقدر تبدا غدا في الصباح.",
        "الجواب الواضح بنعم والوقت كيبين بلي نتا واجد.",
      ),
      step(
        "Parfait, je vous envoie l'adresse par message.",
        ["Très bien, merci beaucoup, à demain.", "D'accord, merci, à demain matin."],
        "شكرو وأكد اللقاء ديال غدا.",
        "سد المكالمة بالشكر والتأكيد، بلا ما تقطع فجأة.",
      ),
    ],
  },
  {
    id: "stranger-problem",
    titleDarija: "مشكل صغير مع غريب",
    settingDarija: "تصادمتي مع واحد في الزنقة بلا قصد، وهو تعصب شوية. بغيتي تهدن الوضع.",
    audience: "stranger",
    level: "A2",
    goalDarija: "تعتذر، تهدن، وتخرج من المشكل بسلام.",
    steps: [
      step(
        "Eh, fais attention !",
        ["Pardon, excusez-moi, je ne vous ai pas vu.", "Excusez-moi, je suis désolé."],
        "اعتذر بسرعة وقول بلي ما شفتيهش.",
        "الاعتذار الأول كينقص العصبية، حتى إلا ما كانش الغلط كامل ديالك.",
        "C'est toi qui dois faire attention !",
      ),
      step(
        "Tu regardes où tu marches ?",
        ["Je suis désolé, ça va, vous n'avez rien ?", "Pardon, vous allez bien ?"],
        "عاود الاعتذار وسول واش هو بخير.",
        "السؤال على سلامتو كيبين بلي نتا ماشي باغي المشكل.",
      ),
      step(
        "Bon, c'est bon, laisse tomber.",
        ["Merci, bonne journée.", "Merci de votre compréhension."],
        "شكرو وتمنى ليه نهار زوين.",
        "ملي كيهدن الوضع، سد الكلام بالشكر ومشي على خاطرك.",
      ),
      step(
        "La prochaine fois, fais attention.",
        ["Oui, promis, au revoir.", "D'accord, pardon encore, au revoir."],
        "قبل النصيحة وودع بهدوء.",
        "القبول الهادئ كيسد الباب على جدال جديد.",
        "Ouais, c'est ça, dégage.",
      ),
    ],
  },
  {
    id: "shop-clothes",
    titleDarija: "في محل الملابس",
    settingDarija: "دخلتي لمحل ملابس وبغيتي سروال أسود بمقاسك.",
    audience: "stranger",
    level: "A1",
    goalDarija: "تقول شنو بغيتي، تعطي المقاس، وتجرب.",
    steps: [
      step(
        "Bonjour, je peux vous aider ?",
        ["Bonjour, je cherche un pantalon noir.", "Bonjour, oui, je cherche un pantalon."],
        "سلم وقول شنو كتقلب عليه.",
        "مع البائع كنستعملو صيغة الاحترام والطلب الواضح.",
        "Salut, je veux un pantalon.",
      ),
      step(
        "Quelle taille faites-vous ?",
        ["Je fais du quarante-deux.", "Ma taille, c'est le quarante-deux."],
        "قول المقاس ديالك برقم واضح.",
        "المقاس بالرقم كيختصر الطريق وكيمنع الغلط.",
      ),
      step(
        "Vous voulez essayer celui-ci ?",
        ["Oui, où sont les cabines, s'il vous plaît ?", "Oui, merci, je peux l'essayer ?"],
        "قبل وسول فين تقدر تجرب.",
        "السؤال بأدب على المكان أحسن من الدوران في المحل بلا سؤال.",
      ),
      step(
        "Il vous va très bien.",
        ["Merci, je le prends.", "Merci, je vais le prendre."],
        "شكرو وقول بلي غادي تاخدو.",
        "قرار واضح وشكر قصير كيسدو الشراء بلا تردد.",
      ),
    ],
  },
  {
    id: "transport-bus",
    titleDarija: "في الحافلة",
    settingDarija: "ركبتي الحافلة وبغيتي تتأكد بلي غادية للمحطة وتعرف فين تنزل.",
    audience: "stranger",
    level: "A1",
    goalDarija: "تسول السائق وتفهم فين غادي تنزل.",
    steps: [
      step(
        "Bonjour, montez, s'il vous plaît.",
        ["Bonjour, ce bus va bien à la gare ?", "Bonjour, pardon, c'est le bus pour la gare ?"],
        "سلم وتأكد بلي الحافلة غادية للمحطة.",
        "السؤال قبل ما تجلس كيمنع تركب في الطريق الغلط.",
        "Salut, la gare, c'est par là ?",
      ),
      step(
        "Oui, c'est le terminus.",
        ["Merci, je descends à quel arrêt ?", "D'accord, je descends où, s'il vous plaît ?"],
        "شكرو وسول فين خاصك تنزل.",
        "مع السائق الكلام قصير ومحترم، حيت هو خدام ومركز على الطريق.",
      ),
      step(
        "À l'arrêt Gare Centrale.",
        ["D'accord, merci beaucoup.", "Très bien, merci."],
        "أكد بلي فهمتي وشكر.",
        "التأكيد القصير كيبين بلي سمعتي الجواب مزيان.",
      ),
      step(
        "Attention à la marche en descendant.",
        ["Merci, bonne journée !", "Merci beaucoup, au revoir."],
        "شكرو على التنبيه وودعو.",
        "الشكر عند النزول عادة زوينة وكتخلي صورة محترمة.",
      ),
    ],
  },
  {
    id: "neighbour-noise",
    titleDarija: "مع الجار الكبير في السن",
    settingDarija: "الجار ديالك كبير في السن وجا كيطلب منك تنقص الصوت في الليل.",
    audience: "elder",
    level: "A2",
    goalDarija: "تسمع، تعتذر، وتطمنو بلا ما تجرحو.",
    steps: [
      step(
        "Bonsoir, le bruit est un peu fort ce soir.",
        ["Bonsoir, pardon, je baisse le son tout de suite.", "Bonsoir, excusez-moi, je vais faire moins de bruit."],
        "سلم واعتذر وقول بلي غادي تنقص الصوت دابا.",
        "مع الكبير في السن الاحترام والهدوء قبل كلشي.",
        "Salut, c'est pas si fort.",
      ),
      step(
        "Merci, je me lève tôt demain.",
        ["Je comprends, excusez-moi pour le bruit.", "Pardon, je ne savais pas."],
        "بين بلي فهمتي السبب وعاود الاعتذار.",
        "ملي كتفهم السبب، الاعتذار كيولي صادق ومقبول.",
      ),
      step(
        "Ce n'est pas grave, ça arrive.",
        ["Merci de votre compréhension, bonne nuit.", "Merci beaucoup, bonne nuit."],
        "شكرو على التفهم وتمنى ليه ليلة زوينة.",
        "الشكر على التفهم كيحفظ العلاقة الزوينة مع الجيران.",
      ),
      step(
        "Bonne nuit à vous aussi.",
        ["Bonne nuit, à demain.", "Merci, à demain."],
        "جاوب بنفس التمني وودع بهدوء.",
        "الوداع الهادئ في الليل هو المناسب مع الجار.",
      ),
    ],
  },
  {
    id: "admin-office",
    titleDarija: "في مكتب الأوراق",
    settingDarija: "مشيتي لمكتب على قبل ملفك، والموظف كيسولك على الموعد والأوراق.",
    audience: "stranger",
    level: "A2",
    goalDarija: "تقدم راسك، تعطي الورقة، وتفهم شنو ناقص.",
    steps: [
      step(
        "Bonjour, vous avez rendez-vous ?",
        ["Bonjour, oui, à dix heures, pour mon dossier.", "Bonjour, oui, j'ai rendez-vous à dix heures."],
        "سلم وقول وقت الموعد وسبب الزيارة.",
        "في المكتب الكلام المحترم والواضح كيعاونك تكمل بلا مشكل.",
        "Salut, ouais, à dix heures.",
      ),
      step(
        "Vous avez une pièce d'identité ?",
        ["Oui, la voici.", "Oui, voici ma pièce d'identité."],
        "قول نعم وعطيه البطاقة ديالك.",
        "جواب قصير مع الورقة في اليد كيختصر الوقت.",
      ),
      step(
        "Il manque un justificatif de domicile.",
        ["D'accord, je peux l'apporter demain ?", "Pardon, je l'apporte demain, c'est possible ?"],
        "سول واش تقدر تجيب الورقة الناقصة غدا.",
        "السؤال على الحل أحسن من السكوت ولا الجدال.",
      ),
      step(
        "Oui, avant midi.",
        ["Très bien, merci, bonne journée.", "D'accord, avant midi, merci beaucoup."],
        "أكد الوقت وشكر وودع.",
        "إعادة الوقت كتأكد بلي فهمتي الشرط مزيان.",
      ),
    ],
  },
  {
    id: "bakery-counter",
    titleDarija: "عند بائع الخبز والحلويات",
    settingDarija: "خدام ورا طاولة البيع، وزبون كيطلب الخبز والحلويات وكيخلص.",
    audience: "stranger",
    level: "A1",
    goalDarija: "تستقبل الزبون، تكمل الطلب، وتقول الثمن.",
    steps: [
      step(
        "Bonjour, je voudrais deux croissants, s'il vous plaît.",
        ["Bonjour, bien sûr, et avec ceci ?", "Bonjour, voilà, autre chose ?"],
        "سلم وعطيه الطلب وسول واش بغا شي حاجة أخرى.",
        "مع الزبون السؤال على الزيادة كيكون بأدب وبابتسامة.",
        "Salut, tiens, autre chose ?",
      ),
      step(
        "Une baguette aussi.",
        ["Voilà, ça fera quatre euros cinquante.", "Bien sûr, ça fera quatre euros cinquante."],
        "عطيه الخبز وقول الثمن كامل.",
        "الثمن الواضح بلا تردد كيطمن الزبون.",
      ),
      step(
        "Je paie par carte.",
        ["Parfait, merci, bonne journée !", "Très bien, merci beaucoup."],
        "أكد الخلاص وشكر وتمنى نهار زوين.",
        "الكلمة الزوينة عند الخلاص كتخلي الزبون يرجع.",
      ),
      step(
        "Merci, au revoir !",
        ["Au revoir, à bientôt !", "Merci à vous, bonne journée !"],
        "ودعو وتمنى تشوفو قريبا.",
        "الوداع الدافئ مع الاحترام هو صورة المحل الزوين.",
      ),
    ],
  },
  {
    id: "market-stall",
    titleDarija: "في السوق",
    settingDarija: "في السوق كتشري الخضرة وكتسول على الثمن قبل ما تختار.",
    audience: "stranger",
    level: "A1",
    goalDarija: "تطلب بالوزن وتسول على الثمن بلا حشمة.",
    steps: [
      step(
        "Bonjour ! Qu'est-ce qu'il vous faut ?",
        ["Bonjour, un kilo de tomates, s'il vous plaît.", "Bonjour, je voudrais des tomates, s'il vous plaît."],
        "سلم وطلب كيلو ديال مطيشة.",
        "في السوق السلام والطلب الواضح كيبداو الكلام مزيان.",
        "Salut, des tomates, vite.",
      ),
      step(
        "Elles sont très bonnes aujourd'hui.",
        ["D'accord, et les pommes, c'est combien le kilo ?", "Très bien, les pommes sont à combien ?"],
        "سول على ثمن التفاح بالكيلو.",
        "السؤال على الثمن قبل الشراء حق عادي، بلا ما تحشم.",
      ),
      step(
        "Deux euros le kilo.",
        ["Je prends un kilo aussi, merci.", "D'accord, un kilo de pommes aussi."],
        "قول بلي غادي تاخد كيلو حتى من التفاح.",
        "القرار الواضح كيعاون البائع يوزن بلا ما يعاود يسول.",
      ),
      step(
        "Voilà, bonne journée !",
        ["Merci, à la semaine prochaine !", "Merci beaucoup, bonne journée !"],
        "شكرو وقول بلي غادي ترجع الأسبوع الجاي.",
        "الوداع الزوين في السوق كيبني علاقة مع البائع.",
      ),
    ],
  },
  {
    id: "pharmacy-help",
    titleDarija: "في الصيدلية",
    settingDarija: "عندك وجع في الراس من البارح ومشيتي للصيدلية تطلب العون.",
    audience: "stranger",
    level: "A2",
    goalDarija: "تشرح شنو كيوجعك وتفهم كيفاش تاخد الدواء.",
    steps: [
      step(
        "Bonjour, je peux vous aider ?",
        ["Bonjour, j'ai mal à la tête depuis hier.", "Bonjour, j'ai mal à la tête et je suis fatigué."],
        "سلم وقول فين الوجع ومن إمتى بدا.",
        "الشرح القصير بالوقت كيعاون الصيدلي يفهم الحالة.",
        "Salut, j'ai mal, donne-moi un truc.",
      ),
      step(
        "Vous avez de la fièvre ?",
        ["Un peu, je me sens fatigué.", "Non, mais je suis très fatigué."],
        "جاوب على السخونية وقول بلي نتا عيان.",
        "جواب صادق وقصير أحسن من التخمين.",
      ),
      step(
        "Prenez ceci le soir, après le repas.",
        ["D'accord, combien de fois par jour ?", "Très bien, le soir après le repas."],
        "سول شحال من مرة في النهار تاخد الدواء.",
        "السؤال على الطريقة كيمنع الغلط في الدواء.",
      ),
      step(
        "Deux fois, matin et soir.",
        ["Merci beaucoup, au revoir.", "D'accord, matin et soir, merci."],
        "عاود الطريقة وشكر وودع.",
        "إعادة الطريقة كتأكد بلي فهمتي قبل ما تخرج.",
      ),
    ],
  },
  {
    id: "friend-evening",
    titleDarija: "مع صاحبك في الليل",
    settingDarija: "صاحبك عيط ليك باش تخرجو تاكلو شي حاجة مع بعضياتكم.",
    audience: "friend",
    level: "A1",
    goalDarija: "تتفق على الوقت والمكان بكلام الصحاب الطبيعي.",
    steps: [
      step(
        "Salut, tu fais quoi ce soir ?",
        ["Salut, rien de spécial, et toi ?", "Salut, je suis libre ce soir."],
        "جاوب بلي ما عندك حتى برنامج وسولو هو.",
        "مع الصاحب السلام القصير وكلام القرب هو الطبيعي.",
        "Bonsoir, monsieur, je suis disponible.",
      ),
      step(
        "On va manger un truc ensemble ?",
        ["Carrément, je finis à dix-neuf heures.", "Oui, avec plaisir, je finis à dix-neuf heures."],
        "قبل بحماس وقول إمتى غادي تسالي الخدمة.",
        "كلمة الحماس بين الصحاب كتبين الفرحة، ماشي قلة الأدب.",
      ),
      step(
        "Je passe te chercher ?",
        ["Oui, merci, envoie-moi un message quand tu arrives.", "Oui, appelle-moi quand tu es en bas."],
        "قبل وقول ليه يعلمك ملي يوصل.",
        "الاتفاق الواضح على اللقاء كيمنع الانتظار بلا فايدة.",
      ),
      step(
        "Ça marche, à tout à l'heure !",
        ["À tout à l'heure, merci !", "Parfait, à ce soir !"],
        "أكد اللقاء وشكرو.",
        "الوداع القصير الدافئ هو كلام الصحاب الحقيقي.",
      ),
    ],
  },
];

// ---------------------------------------------------------------------------
// 2) Quick-reply challenge: one line from the other person, answer fast.
// answersFr lists accepted fast answers; register says which world the
// answer belongs to, so the learner feels the difference under time.
// ---------------------------------------------------------------------------

export interface QuickReplyPrompt {
  id: string;
  situationDarija: string;
  npcFr: string;
  answersFr: string[];
  register: StreetRegisterLevel;
  audience: StreetAudience;
}

const qr = (
  id: string,
  situationDarija: string,
  npcFr: string,
  answersFr: string[],
  register: StreetRegisterLevel,
  audience: StreetAudience,
): QuickReplyPrompt => ({ id, situationDarija, npcFr, answersFr, register, audience });

export const quickReplyPrompts: QuickReplyPrompt[] = [
  qr("qr-boss-late", "وصلتي معطل للخدمة والمسؤول كيشوف فيك.", "Tu es en retard ce matin.", ["Pardon, excusez-moi, le bus était en retard.", "Je suis désolé, ça ne se reproduira pas."], "formal", "boss"),
  qr("qr-boss-done", "ساليتي الشغل اللي طلبو منك المسؤول.", "Tu as terminé le travail ?", ["Oui, c'est terminé.", "Oui, tout est fini."], "formal", "boss"),
  qr("qr-boss-understand", "المسؤول شرح ليك شي حاجة بسرعة وما فهمتيش.", "Tu as compris ce qu'il faut faire ?", ["Pardon, vous pouvez répéter lentement ?", "Je n'ai pas bien compris, excusez-moi."], "formal", "boss"),
  qr("qr-boss-day-off", "بغيتي تطلب نهار عطلة من المسؤول.", "Tu voulais me parler ?", ["Oui, je voudrais un jour de congé, s'il vous plaît.", "Oui, est-ce que je peux prendre un jour la semaine prochaine ?"], "formal", "boss"),
  qr("qr-boss-help", "الشغل كتير عليك وبغيتي العون.", "Tout va bien de ton côté ?", ["J'ai besoin d'aide, s'il vous plaît.", "C'est beaucoup, quelqu'un peut m'aider ?"], "formal", "boss"),
  qr("qr-boss-thanks", "المسؤول شكرك على الشغل ديال اليوم.", "Merci pour ton travail aujourd'hui.", ["Merci à vous, bonne soirée.", "Avec plaisir, à demain."], "formal", "boss"),
  qr("qr-colleague-help", "زميلك طلب منك تعاونو في الشغل.", "Tu peux me donner un coup de main ?", ["Bien sûr, j'arrive.", "Oui, deux minutes et je viens."], "safe", "colleague"),
  qr("qr-colleague-break", "زميلك سولك واش بغيتي ترتاح شوية.", "On fait une pause ?", ["Oui, bonne idée.", "D'accord, cinq minutes."], "safe", "colleague"),
  qr("qr-colleague-swap", "زميلك بغا يبدل معاك وقت الخدمة.", "Tu peux échanger ton horaire avec moi ?", ["Oui, pas de problème.", "D'accord, quel jour ?"], "safe", "colleague"),
  qr("qr-colleague-tired", "زميلك بان عليه العياء وسولك على حالك.", "Ça va, toi ?", ["Ça va, un peu fatigué, et toi ?", "Oui, ça va, merci."], "safe", "colleague"),
  qr("qr-colleague-lost", "ما لقيتيش الأدوات اللي خاصك في الخدمة.", "Tu cherches quelque chose ?", ["Oui, où sont les gants ?", "Je cherche les cartons, tu sais où ils sont ?"], "safe", "colleague"),
  qr("qr-colleague-goodbye", "ساليتو الخدمة وزميلك غادي يمشي.", "Allez, bonne soirée, à demain !", ["À demain, bonne soirée !", "Merci, à demain !"], "safe", "colleague"),
  qr("qr-friend-news", "صاحبك سولك على أخبارك.", "Alors, quoi de neuf ?", ["Rien de spécial, et toi ?", "Ça va, je travaille beaucoup."], "street", "friend"),
  qr("qr-friend-late", "صاحبك تعطل عليك في اللقاء.", "Désolé, je suis en retard !", ["C'est pas grave, t'inquiète.", "Pas de souci, assieds-toi."], "street", "friend"),
  qr("qr-friend-invite", "صاحبك عيط ليك تخرج معاه.", "Tu viens avec nous ce soir ?", ["Carrément, à quelle heure ?", "Oui, je viens, on se retrouve où ?"], "street", "friend"),
  qr("qr-friend-joke", "صاحبك قال ليك شي حاجة كتضحك.", "Tu as vu sa tête quand il a goûté ?", ["Ah oui, c'était trop drôle !", "Je n'en peux plus, c'était énorme !"], "street", "friend"),
  qr("qr-friend-help", "صاحبك طلب منك تعاونو يهز شي حاجة ثقيلة.", "Tu peux m'aider à porter ça ?", ["Bien sûr, on y va.", "Oui, prends l'autre côté."], "street", "friend"),
  qr("qr-friend-goodbye", "صاحبك غادي يمشي وبغا يودعك.", "Bon, je file, à plus !", ["À plus, fais attention à toi !", "Salut, on s'appelle !"], "street", "friend"),
  qr("qr-stranger-time", "واحد غريب سولك على الوقت في الزنقة.", "Excusez-moi, vous avez l'heure ?", ["Oui, il est trois heures.", "Pardon, je n'ai pas l'heure."], "safe", "stranger"),
  qr("qr-stranger-way", "واحد غريب ضاع وبغا يعرف الطريق.", "Pardon, la gare, c'est par où ?", ["Tout droit, puis à gauche.", "C'est à cinq minutes, tout droit."], "safe", "stranger"),
  qr("qr-stranger-bump", "تصادمتي مع واحد غريب بلا قصد.", "Attention !", ["Pardon, excusez-moi.", "Je suis désolé, ça va ?"], "safe", "stranger"),
  qr("qr-stranger-queue", "واحد بغا يدخل قدامك في الصف.", "Je peux passer devant vous ?", ["Pardon, j'étais là avant vous.", "Excusez-moi, la queue commence derrière."], "safe", "stranger"),
  qr("qr-stranger-photo", "واحد طلب منك تصورو قدام مكان زوين.", "Vous pouvez me prendre en photo ?", ["Bien sûr, avec plaisir.", "Oui, mettez-vous là."], "safe", "stranger"),
  qr("qr-stranger-door", "واحد شد ليك الباب ونتا داخل.", "Je vous tiens la porte.", ["Merci beaucoup.", "C'est gentil, merci."], "safe", "stranger"),
  qr("qr-elder-seat", "رجل كبير في السن واقف في الحافلة ونتا جالس.", "Pardon, je peux m'asseoir ?", ["Bien sûr, asseyez-vous, je vous en prie.", "Oui, prenez ma place, monsieur."], "formal", "elder"),
  qr("qr-elder-bag", "مرأة كبيرة في السن هازة كيس ثقيل.", "C'est lourd, ce sac.", ["Je peux vous aider, madame ?", "Laissez-moi porter votre sac."], "formal", "elder"),
  qr("qr-elder-stairs", "جارك الكبير في السن طالع في الدرج بشوية.", "Bonjour, jeune homme.", ["Bonjour, vous voulez un coup de main ?", "Bonjour, je vous aide avec vos courses ?"], "formal", "elder"),
  qr("qr-elder-slow", "واحد كبير في السن كيهضر معاك وما سمعتيش مزيان.", "Vous m'avez entendu ?", ["Pardon, vous pouvez répéter lentement ?", "Excusez-moi, je n'ai pas bien entendu."], "formal", "elder"),
  qr("qr-elder-thanks", "واحد كبير في السن شكرك على العون.", "Merci, vous êtes gentil.", ["Avec plaisir, bonne journée.", "Je vous en prie, prenez soin de vous."], "formal", "elder"),
  qr("qr-shop-price", "في محل وبغيتي تعرف ثمن شي حاجة.", "Vous cherchez quelque chose ?", ["Oui, c'est combien, s'il vous plaît ?", "Bonjour, quel est le prix de celui-ci ?"], "safe", "stranger"),
  qr("qr-shop-size", "البائع سولك على المقاس ديالك.", "Quelle taille, s'il vous plaît ?", ["Je fais du quarante-deux.", "Ma taille, c'est le moyen."], "safe", "stranger"),
  qr("qr-shop-pay", "وصلتي لمكان الخلاص في المحل.", "Vous payez comment ?", ["Par carte, s'il vous plaît.", "En espèces, merci."], "safe", "stranger"),
  qr("qr-shop-bag", "البائع سولك واش بغيتي كيس.", "Vous voulez un sac ?", ["Oui, s'il vous plaît.", "Non merci, j'ai mon sac."], "safe", "stranger"),
  qr("qr-cafe-order", "الخادم في القهوة سولك شنو بغيتي.", "Bonjour, vous désirez ?", ["Bonjour, un café, s'il vous plaît.", "Bonjour, un thé, s'il vous plaît."], "safe", "stranger"),
  qr("qr-cafe-bill", "ساليتي وبغيتي تخلص في القهوة.", "Tout s'est bien passé ?", ["Oui merci, l'addition, s'il vous plaît.", "Très bien, je peux payer ?"], "safe", "stranger"),
  qr("qr-transport-ticket", "المراقب في القطار طلب منك التذكرة.", "Votre titre de transport, s'il vous plaît.", ["Le voici, monsieur.", "Oui, un instant, le voici."], "formal", "stranger"),
  qr("qr-transport-stop", "بغيتي تنزل في المحطة الجاية والحافلة عامرة.", "Pardon, vous descendez ?", ["Oui, je descends au prochain arrêt.", "Pardon, je descends ici, merci."], "safe", "stranger"),
  qr("qr-transport-late", "القطار تعطل ونتا غادي للخدمة.", "Le train aura dix minutes de retard.", ["D'accord, merci pour l'information.", "Je vais prévenir mon travail."], "safe", "stranger"),
  qr("qr-phone-hello", "الهاتف كيصوني ورقم ما كتعرفوش.", "Allô, bonjour, je vous appelle pour le poste.", ["Bonjour, oui, je vous écoute.", "Bonjour, merci de m'appeler."], "formal", "boss"),
  qr("qr-phone-repeat", "اللي كيهضر معاك في الهاتف كيهضر بسرعة.", "Vous pouvez venir jeudi à neuf heures ?", ["Pardon, vous pouvez répéter lentement ?", "Jeudi à neuf heures, c'est bien ça ?"], "formal", "boss"),
  qr("qr-phone-address", "بغيتي تعرف عنوان اللقاء بالضبط.", "On se retrouve devant l'entrée.", ["D'accord, quelle est l'adresse exacte ?", "Très bien, vous pouvez m'envoyer l'adresse ?"], "formal", "boss"),
  qr("qr-phone-friend", "صاحبك عيط ليك في الهاتف.", "Allô, t'es où ?", ["Je suis à la maison, et toi ?", "J'arrive, cinq minutes."], "street", "friend"),
  qr("qr-home-neighbour", "جارك سلم عليك في الدرج.", "Bonjour, ça va ?", ["Bonjour, ça va bien, merci, et vous ?", "Bonjour, très bien, bonne journée."], "safe", "elder"),
  qr("qr-home-landlord", "مول الدار عيط ليك على الكراء.", "Bonjour, je vous appelle pour le loyer.", ["Bonjour, oui, je vous écoute.", "Bonjour, le loyer part demain."], "formal", "stranger"),
  qr("qr-admin-missing", "الموظف قال ليك بلي ناقصاك ورقة.", "Il manque un document dans votre dossier.", ["D'accord, lequel, s'il vous plaît ?", "Je peux l'apporter demain ?"], "formal", "stranger"),
  qr("qr-admin-wait", "الموظف طلب منك تسنى شوية.", "Asseyez-vous, on vous appelle.", ["Très bien, merci.", "D'accord, j'attends ici."], "formal", "stranger"),
  qr("qr-conflict-calm", "واحد كيغوت عليك في الزنقة بلا سبب واضح.", "Eh, tu fais quoi là ?", ["Pardon, je ne cherche pas de problème.", "Excusez-moi, je m'en vais."], "safe", "stranger"),
  qr("qr-conflict-queue", "واحد تعصب عليك في الصف.", "Vous passez devant tout le monde !", ["Pardon, je n'avais pas vu la queue.", "Excusez-moi, je vais derrière."], "safe", "stranger"),
];

// ---------------------------------------------------------------------------
// 3) Register map: how to speak to each audience. safeFr is the form to use,
// streetFr is the casual form to understand (and to use only where the note
// says it fits), noteDarija explains the difference.
// ---------------------------------------------------------------------------

export interface RegisterExample {
  safeFr: string;
  streetFr: string;
  noteDarija: string;
}

export interface AudienceRegisterGuide {
  audience: StreetAudience;
  titleDarija: string;
  sayDarija: string[];
  avoidDarija: string[];
  examples: RegisterExample[];
}

const ex = (safeFr: string, streetFr: string, noteDarija: string): RegisterExample => ({ safeFr, streetFr, noteDarija });

export const registerMap: AudienceRegisterGuide[] = [
  {
    audience: "boss",
    titleDarija: "مع المسؤول",
    sayDarija: [
      "سلم بصيغة الاحترام في الأول وفي الوداع.",
      "جاوب على الشغل بوضوح: شنو ساليتي وشنو بقا.",
      "إلا ما فهمتيش، طلب يعاود بشوية بلا حشمة.",
      "اعتذر بسرعة إلا تعطلتي ولا غلطتي، وقول الحل.",
    ],
    avoidDarija: [
      "ما تستعملش كلام الصحاب ولا الضحك الثقيل.",
      "ما تجاوبش بكلمة وحدة بلا سلام ولا شكر.",
      "ما تقولش بلي المشكل ماشي ديالك، قول شنو غادي تدير.",
    ],
    examples: [
      ex("Bonjour, comment allez-vous ?", "Salut, ça va ?", "السلام المحترم هو الباب الأول مع المسؤول، وسلام الصحاب كيبقى للصحاب."),
      ex("Pardon, je suis en retard, le bus était bloqué.", "Désolé, je suis à la bourre.", "الاعتذار مع السبب القصير كيبين الجدية، وكلام الزنقة كينقص من صورتك."),
      ex("Je n'ai pas bien compris, vous pouvez répéter ?", "J'ai rien pigé.", "طلب الإعادة بأدب حق عادي، والكلام القاصح كيبان بحال قلة احترام."),
      ex("Oui, c'est terminé, il ne reste rien.", "Ouais, c'est bon.", "الجواب الكامل على الشغل كيطمن المسؤول بلا ما يعاود يسول."),
      ex("Est-ce que je peux prendre un jour de congé ?", "Je peux prendre un jour off ?", "طلب العطلة بصيغة السؤال المحترمة كيعطي جواب أحسن."),
      ex("Merci beaucoup, bonne soirée, à demain.", "Merci, à plus.", "الوداع المحترم كيسد النهار بصورة زوينة عليك."),
      ex("J'ai besoin d'aide, s'il vous plaît.", "J'y arrive pas tout seul.", "طلب العون بوضوح أحسن من السكوت حتى يوقع المشكل."),
    ],
  },
  {
    audience: "colleague",
    titleDarija: "مع الزميل في الخدمة",
    sayDarija: [
      "استعمل صيغة القرب والكلام القصير الواضح.",
      "بين بلي سمعتي الطلب، وجاوب بوقت واضح.",
      "شكر الزميل ملي يعاونك، حتى على الحاجات الصغار.",
      "في الزحام، الجواب القصير هو العون الحقيقي.",
    ],
    avoidDarija: [
      "ما تهضرش بصيغة رسمية ثقيلة، غادي تبان بعيد عليهم.",
      "ما تجاوبش بقسوة ملي يكون الضغط كبير.",
      "ما تخليش الزميل يستنى بلا جواب.",
    ],
    examples: [
      ex("Salut, ça va ce matin ?", "Bonjour, comment allez-vous ce matin ?", "مع الزميل السلام القصير الدافئ هو الطبيعي، والرسمي بزاف كيبعدك عليهم."),
      ex("Oui, j'arrive, deux minutes.", "Je vous apporte cela immédiatement.", "الوقت القصير الواضح كافي بين الزملاء في الزحام."),
      ex("Tu peux m'aider, s'il te plaît ?", "Pourriez-vous m'aider, je vous prie ?", "طلب العون بصيغة القرب هو كلام الخدمة اليومي."),
      ex("C'est bon, j'ai fini ma partie.", "Ma tâche est achevée.", "الكلام البسيط كيوصل المعلومة بلا تكلف."),
      ex("On fait une pause ?", "Souhaitez-vous prendre une pause ?", "السؤال القصير على الراحة كيكون خفيف بين الزملاء."),
      ex("Merci, tu m'as bien aidé.", "Je vous remercie infiniment.", "الشكر الدافئ القصير كيبني العلاقة في الخدمة."),
      ex("À demain, bonne soirée !", "Au revoir, monsieur, à demain.", "الوداع الخفيف هو المناسب مع اللي خدام معاك كل نهار."),
    ],
  },
  {
    audience: "friend",
    titleDarija: "مع الصاحب",
    sayDarija: [
      "هضر بكلام القرب والضحك الخفيف.",
      "استعمل الكلمات القصيرة ديال كل نهار بلا خوف.",
      "بين الفرحة والحماس ملي يتفق معاك على شي حاجة.",
      "إلا تعطل ولا غلط، سامح بسرعة وبكلمة زوينة.",
    ],
    avoidDarija: [
      "ما تهضرش بصيغة رسمية، غادي يضحك عليك ويحس بالبعد.",
      "ما تستعملش الكلام القاصح حتى في الضحك إلا كنت متأكد من العلاقة.",
      "ما تسكتش ملي ما فهمتيش، سول عادي.",
    ],
    examples: [
      ex("Salut, ça va ?", "Bonjour, comment allez-vous ?", "مع الصاحب السلام القصير هو الطبيعي، والرسمي كيبان غريب."),
      ex("Carrément, je viens avec toi.", "Je vous remercie de votre invitation.", "كلمة الحماس كتبين الفرحة بين الصحاب."),
      ex("T'inquiète, c'est pas grave.", "Ne vous inquiétez pas, ce n'est pas grave.", "المسامحة القصيرة هي كلام الصحاب ملي يوقع غلط صغير."),
      ex("On se retrouve où ?", "Où souhaitez-vous que nous nous retrouvions ?", "السؤال القصير على مكان اللقاء هو اليومي."),
      ex("Je suis crevé ce soir.", "Je suis extrêmement fatigué ce soir.", "كلمة العياء ديال الزنقة كتتفهم بين الصحاب وكتضحك شوية."),
      ex("À plus, on s'appelle !", "Au revoir, à très bientôt.", "الوداع القصير مع وعد بالمكالمة هو عادة الصحاب."),
      ex("Tu veux un coup de main ?", "Puis-je vous offrir mon aide ?", "عرض العون بكلام القرب كيكون دافئ وطبيعي."),
    ],
  },
  {
    audience: "stranger",
    titleDarija: "مع واحد غريب",
    sayDarija: [
      "بدا ديما بالسلام والاعتذار قبل السؤال.",
      "استعمل صيغة الاحترام حتى تعرف الشخص مزيان.",
      "سول بجملة قصيرة وواضحة، وشكر في الآخر.",
      "إلا وقع مشكل، اعتذر وهدن ومشي بسلام.",
    ],
    avoidDarija: [
      "ما تبداش السؤال بلا سلام، كيبان بحال الأمر.",
      "ما تستعملش صيغة القرب مع واحد ما كتعرفوش.",
      "ما تجاوبش على العصبية بعصبية أخرى.",
    ],
    examples: [
      ex("Bonjour, excusez-moi, la gare est loin ?", "Salut, la gare, c'est où ?", "السلام والاعتذار قبل السؤال كيفتحو الباب مع الغريب."),
      ex("Pardon, vous avez l'heure ?", "T'as l'heure ?", "السؤال على الوقت بصيغة الاحترام هو الزوين في الزنقة."),
      ex("Excusez-moi, je descends ici.", "Pousse-toi, je descends.", "في الحافلة الاعتذار القصير كيخلي الناس يوسعو ليك الطريق."),
      ex("Merci beaucoup, bonne journée.", "Merci, salut.", "الشكر مع تمني نهار زوين كيسد الكلام بأدب."),
      ex("Pardon, je ne vous ai pas vu.", "Fais attention, toi !", "الاعتذار كيهدن المشكل، والجواب القاصح كيكبرو."),
      ex("Vous pouvez me prendre en photo ?", "Prends-moi en photo.", "طلب العون بصيغة السؤال المحترمة كيعطي جواب زوين."),
      ex("Excusez-moi, la queue commence où ?", "Je passe devant, d'accord ?", "السؤال على الصف بأدب كيمنع المشاكل بلا جدال."),
    ],
  },
  {
    audience: "elder",
    titleDarija: "مع الكبير في السن",
    sayDarija: [
      "سلم بصيغة الاحترام وهضر بشوية وبوضوح.",
      "عرض العون بلا ما تفرض راسك عليه.",
      "سمع حتى يسالي، وما تقطعش عليه الكلام.",
      "شكرو على أي عون ولا نصيحة، حتى إلا كانت صغيرة.",
    ],
    avoidDarija: [
      "ما تستعملش كلام الشباب ولا الاختصار الثقيل.",
      "ما تهضرش بسرعة، الصوت الواضح هو الاحترام.",
      "ما تضحكش على البطء ديالو ولا على النسيان.",
    ],
    examples: [
      ex("Bonjour, comment allez-vous aujourd'hui ?", "Salut, ça va ?", "السؤال على الحال بصيغة الاحترام كيفرح الكبير في السن."),
      ex("Asseyez-vous, je vous en prie.", "Assieds-toi là.", "عرض المكان بأدب هو أول علامة على الاحترام."),
      ex("Je peux porter votre sac ?", "Donne-moi ton sac.", "عرض العون بصيغة السؤال كيحفظ الكرامة ديالو."),
      ex("Pardon, vous pouvez répéter lentement ?", "Quoi ? Répète.", "طلب الإعادة بشوية وبأدب أحسن من كلمة قاصحة."),
      ex("Merci de votre compréhension.", "Merci, c'est bon.", "الشكر على التفهم كيحفظ العلاقة، خصوصا مع الجيران."),
      ex("Bonne nuit, prenez soin de vous.", "Bonne nuit, à plus.", "التمني بالعناية بالنفس كلمة دافئة ومحترمة."),
      ex("Excusez-moi pour le bruit hier soir.", "Désolé pour hier, c'était rien.", "الاعتذار الكامل على الإزعاج كيبين بلي نتا جار محترم."),
    ],
  },
];

// ---------------------------------------------------------------------------
// 4) Outside missions: small real tasks to do in the street today.
// phraseFr is the one line to say; reportPromptDarija asks what happened,
// so speaking outside becomes part of the learning loop.
// ---------------------------------------------------------------------------

export interface OutsideMission {
  id: string;
  missionDarija: string;
  phraseFr: string;
  reportPromptDarija: string;
  audience: StreetAudience;
  placeDarija: string;
}

const mission = (
  id: string,
  missionDarija: string,
  phraseFr: string,
  reportPromptDarija: string,
  audience: StreetAudience,
  placeDarija: string,
): OutsideMission => ({ id, missionDarija, phraseFr, reportPromptDarija, audience, placeDarija });

export const outsideMissions: OutsideMission[] = [
  mission("m-bakery-hello", "دخل عند بائع الخبز، سلم عليه وطلب خبزة وحدة.", "Bonjour, une baguette, s'il vous plaît.", "شنو جاوبك البائع؟ وكيفاش حسيتي ونتا كتطلب؟", "stranger", "عند بائع الخبز"),
  mission("m-cafe-coffee", "اجلس في قهوة وطلب قهوة بالحليب.", "Bonjour, un café au lait, s'il vous plaît.", "واش فهمك من أول مرة؟ شنو قال ليك؟", "stranger", "في القهوة"),
  mission("m-ask-time", "سول واحد غريب على الوقت في الزنقة.", "Excusez-moi, vous avez l'heure ?", "شنو كان الجواب؟ وكيفاش كانت ردة الفعل ديالو؟", "stranger", "في الزنقة"),
  mission("m-ask-way", "سول على طريق المحطة واخا كنت عارفها.", "Pardon, la gare est loin d'ici ?", "كيفاش شرح ليك الطريق؟ شنو الكلمات اللي فهمتي؟", "stranger", "في الزنقة"),
  mission("m-thank-driver", "ملي تنزل من الحافلة، شكر السائق بصوت واضح.", "Merci, bonne journée !", "واش جاوبك السائق؟ كيفاش حسيتي من بعد؟", "stranger", "في الحافلة"),
  mission("m-market-price", "في السوق، سول على ثمن كيلو ديال مطيشة قبل ما تشري.", "Bonjour, c'est combien le kilo de tomates ?", "شنو كان الثمن؟ واش شريتي ولا غير سولتي؟", "stranger", "في السوق"),
  mission("m-shop-size", "في محل ملابس، سول البائع على مقاسك في شي حاجة عجباتك.", "Bonjour, vous avez cette taille en quarante-deux ?", "شنو جاوبك؟ واش لقيتي المقاس ديالك؟", "stranger", "في محل الملابس"),
  mission("m-neighbour-hello", "سلم على جارك في الدرج وسولو على حالو.", "Bonjour, comment allez-vous ?", "شنو قال ليك الجار؟ واش طول معاك الكلام؟", "elder", "في الدار"),
  mission("m-elder-seat", "في الحافلة، عرض مكانك على واحد كبير في السن.", "Asseyez-vous, je vous en prie.", "كيفاش كانت ردة الفعل ديالو؟ شنو قال ليك؟", "elder", "في الحافلة"),
  mission("m-colleague-thanks", "شكر زميل في الخدمة على عون صغير دارو ليك.", "Merci, tu m'as bien aidé.", "شنو جاوبك الزميل؟ واش بان عليه الفرح؟", "colleague", "في الخدمة"),
  mission("m-colleague-pause", "اقترح على زميلك ترتاحو شوية مع بعضياتكم.", "On fait une pause ?", "واش قبل؟ شنو هضرتوا عليه في الراحة؟", "colleague", "في الخدمة"),
  mission("m-boss-done", "قول للمسؤول بلي ساليتي الشغل اللي طلبو منك.", "C'est terminé, il ne reste rien.", "شنو قال ليك المسؤول من بعد؟", "boss", "في الخدمة"),
  mission("m-boss-repeat", "إلا ما فهمتيش شرح المسؤول، طلب منو يعاود بشوية.", "Pardon, vous pouvez répéter lentement ?", "واش فهمتي في المرة الثانية؟ شنو كان الشرح؟", "boss", "في الخدمة"),
  mission("m-friend-call", "عيط لصاحبك واقترح عليه تخرجو في نهاية الأسبوع.", "Salut, on se voit ce week-end ?", "شنو اتفقتوا عليه؟ إمتى وفين غادي تلاقاو؟", "friend", "في الهاتف"),
  mission("m-friend-compliment", "قول لصاحبك كلمة زوينة على شي حاجة دارها مزيان.", "Bravo, tu as bien travaillé.", "كيفاش جاوبك؟ واش بان عليه الفرح؟", "friend", "مع الصحاب"),
  mission("m-pharmacy-ask", "في الصيدلية، سول على دواء لوجع الراس.", "Bonjour, j'ai mal à la tête, vous avez quelque chose ?", "شنو عطاك الصيدلي؟ وكيفاش شرح ليك الطريقة؟", "stranger", "في الصيدلية"),
  mission("m-admin-ask", "في مكتب الأوراق، سول على ورقة خاصك تجيبها.", "Bonjour, quels documents faut-il apporter ?", "شنو الأوراق اللي طلب منك؟ كتبهم باش ما تنساش.", "stranger", "في مكتب الأوراق"),
  mission("m-post-send", "في مكتب البريد، سول على ثمن إرسال رسالة.", "Bonjour, c'est combien pour envoyer cette lettre ?", "شنو كان الثمن؟ واش صيفطتي الرسالة؟", "stranger", "في مكتب البريد"),
  mission("m-library-card", "في المكتبة، سول كيفاش تدير بطاقة القراءة.", "Bonjour, comment faire une carte de bibliothèque ?", "شنو طلبوا منك؟ واش بديتي الأوراق؟", "stranger", "في المكتبة"),
  mission("m-park-chat", "في الحديقة، سلم على واحد جالس حداك وسولو على النهار.", "Bonjour, belle journée, non ?", "واش جاوبك؟ شنو هضرتوا عليه؟", "stranger", "في الحديقة"),
  mission("m-weather-talk", "قول لشي واحد في الزنقة كلمة على الجو ديال اليوم.", "Il fait beau aujourd'hui.", "شنو جاوبك؟ واش كمل معاك الكلام؟", "stranger", "في الزنقة"),
  mission("m-lost-ask", "تظاهر بلي ضيعتي وسول على أقرب محطة حافلة.", "Pardon, où est l'arrêt de bus le plus proche ?", "كيفاش شرح ليك؟ شنو الكلمة الجديدة اللي سمعتي؟", "stranger", "في الزنقة"),
  mission("m-restaurant-menu", "في مطعم، طلب تشوف لائحة الأكل قبل ما تجلس.", "Bonjour, je peux voir la carte, s'il vous plaît ?", "شنو قريتي في اللائحة؟ شنو الكلمات اللي عرفتي؟", "stranger", "في المطعم"),
  mission("m-restaurant-water", "في مطعم، طلب الماء مع الأكل ديالك.", "Une carafe d'eau, s'il vous plaît.", "واش فهمك الخادم بسرعة؟ شنو قال؟", "stranger", "في المطعم"),
  mission("m-hotel-ask", "في فندق، سول على وقت الفطور واخا ما كنتش نازل فيه.", "Bonjour, le petit déjeuner est à quelle heure ?", "شنو كان الجواب؟ وفين كيكون الفطور؟", "stranger", "في الفندق"),
  mission("m-delivery-thanks", "ملي توصلك طلبية، شكر اللي وصلها وتمنى ليه نهار زوين.", "Merci beaucoup, bonne journée !", "شنو جاوبك؟ كيفاش كانت ردة الفعل ديالو؟", "stranger", "عند باب الدار"),
  mission("m-queue-ask", "في الصف، سول اللي قدامك واش هادا هو مكان الانتظار.", "Pardon, c'est ici la queue ?", "شنو جاوبك؟ واش كنت في المكان الصحيح؟", "stranger", "في الصف"),
  mission("m-photo-ask", "طلب من واحد غريب يصورك قدام مكان زوين.", "Excusez-moi, vous pouvez me prendre en photo ?", "واش قبل؟ كيفاش كانت الصورة؟", "stranger", "في الزنقة"),
  mission("m-help-bag", "عرض العون على مرأة كبيرة في السن هازة كيس ثقيل.", "Je peux vous aider, madame ?", "واش قبلات العون؟ شنو قالت ليك؟", "elder", "في الزنقة"),
  mission("m-door-hold", "شد الباب لواحد داخل وراك وقول ليه مرحبا.", "Après vous, je vous en prie.", "شنو قال ليك؟ واش شكرك؟", "stranger", "في الزنقة"),
  mission("m-work-ask-tool", "في الخدمة، سول زميلك فين كاينة شي أداة خاصك.", "Tu sais où sont les gants ?", "فين لقاها ليك؟ شنو الكلمة الجديدة اللي تعلمتي؟", "colleague", "في الخدمة"),
  mission("m-work-offer-help", "عرض العون على زميل باين عليه الضغط في الشغل.", "Tu veux un coup de main ?", "واش قبل العون؟ شنو الشغل اللي درتوا مع بعضياتكم؟", "colleague", "في الخدمة"),
  mission("m-friend-plan", "اتفق مع صاحبك على مكان اللقاء بصوت واضح بلا رسائل.", "On se retrouve devant la gare à dix-huit heures.", "واش فهمك من أول مرة؟ شنو عاود عليك؟", "friend", "مع الصحاب"),
  mission("m-shop-return", "في محل، سول كيفاش ترجع حاجة شريتيها وما عجباتكش.", "Bonjour, je peux échanger cet article ?", "شنو قال ليك البائع على الشروط؟", "stranger", "في المحل"),
  mission("m-train-ask", "في المحطة، سول على وقت القطار الجاي لمدينة قريبة.", "Bonjour, le prochain train pour Lyon est à quelle heure ?", "شنو كان الوقت؟ واش فهمتي الجواب كامل؟", "stranger", "في المحطة"),
  mission("m-goodbye-shop", "ملي تخرج من محل، ودع البائع بتمني نهار زوين.", "Merci, bonne journée, au revoir !", "شنو جاوبك البائع؟ كيفاش حسيتي ونتا خارج؟", "stranger", "في المحل"),
];

// ---------------------------------------------------------------------------
// 5) Clear path: basic to advanced, one stage at a time. unlockDarija says
// what opens when the stage is done, so the learner always sees the next door.
// ---------------------------------------------------------------------------

export type StreetPathFocus =
  | "greetings"
  | "daily-buying"
  | "street-transport"
  | "work-talk"
  | "phone-admin"
  | "friends-street"
  | "hard-moments";

export interface StreetPathStage {
  id: string;
  titleDarija: string;
  descDarija: string;
  unlockDarija: string;
  focus: StreetPathFocus;
}

export const streetPathStages: StreetPathStage[] = [
  {
    id: "stage-greetings",
    titleDarija: "السلام والكلمات الأولى",
    descDarija: "تسلم، تشكر، تعتذر، وتودع بصيغة الاحترام وبصيغة القرب، وتعرف الفرق بيناتهم.",
    unlockDarija: "غادي يتفتح ليك الشراء في المحلات والقهوة بلا خوف.",
    focus: "greetings",
  },
  {
    id: "stage-daily-buying",
    titleDarija: "في المحلات والقهوة والسوق",
    descDarija: "تطلب، تسول على الثمن والمقاس، تخلص، وتفهم الجواب القصير ديال البائع.",
    unlockDarija: "غادي يتفتح ليك التحرك في الزنقة والنقل بوحدك.",
    focus: "daily-buying",
  },
  {
    id: "stage-street-transport",
    titleDarija: "في الزنقة والنقل",
    descDarija: "تسول على الطريق والوقت، تركب الحافلة والقطار، وتتعامل مع المراقب والصف بهدوء.",
    unlockDarija: "غادي يتفتح ليك كلام الخدمة مع الزملاء والمسؤول.",
    focus: "street-transport",
  },
  {
    id: "stage-work-talk",
    titleDarija: "في الخدمة",
    descDarija: "تفهم الطلبات، تجاوب على الشغل بوضوح، تطلب العون، وتعتذر وتشرح إلا وقع مشكل.",
    unlockDarija: "غادي يتفتح ليك الهاتف والأوراق والمواعيد المهمة.",
    focus: "work-talk",
  },
  {
    id: "stage-phone-admin",
    titleDarija: "الهاتف والأوراق",
    descDarija: "تجاوب على مكالمة الخدمة، تأكد الوقت والعنوان، وتسول في المكتب على الأوراق الناقصة.",
    unlockDarija: "غادي يتفتح ليك كلام الصحاب وكلمات الشباب بلا ما تغلط في المكان.",
    focus: "phone-admin",
  },
  {
    id: "stage-friends-street",
    titleDarija: "مع الصحاب وكلام الشباب",
    descDarija: "تضحك، تتفق على الخروج، وتفهم كلام الزنقة وتعرف إمتى تقولو وإمتى تخليه غير للفهم.",
    unlockDarija: "غادي يتفتح ليك التعامل مع المواقف الصعبة بهدوء وثقة.",
    focus: "friends-street",
  },
  {
    id: "stage-hard-moments",
    titleDarija: "المواقف الصعبة بهدوء",
    descDarija: "تهدن مشكل مع غريب، تدافع على حقك في الصف بأدب، وتخرج من الجدال بلا ما تكبر المشكل.",
    unlockDarija: "غادي تولي قادر تهضر في أغلب مواقف النهار بلا ما تحبس ولا تخاف.",
    focus: "hard-moments",
  },
];
