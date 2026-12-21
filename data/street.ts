// Street French: safe forms, real spoken forms, and understand-only words.
// Darija explanations are in Arabic script; French appears only as taught language.
export type StreetRegister = "safe" | "street" | "understand";
export type StreetCategoryId = "reactions"|"contractions"|"friends"|"street-transport"|"shops-money"|"work"|"phone-messages"|"slang-verlan"|"arabic-youth"|"conflict";
export interface StreetCategory { id: StreetCategoryId; titleDarija: string; titleEn: string; titleFr: string; descDarija: string; descEn: string }
export const streetCategories: StreetCategory[] = [
  { id: "reactions", titleDarija: "ردود الفعل", titleEn: "Reactions", titleFr: "Réactions", descDarija: "كلمات قصيرة كتجاوب بيها بسرعة ملي كتسمع شي خبر ولا كتحس بشي حاجة.", descEn: "Short words to react fast when you hear news or feel something." },
  { id: "contractions", titleDarija: "الاختصار في الكلام", titleEn: "Spoken shortcuts", titleFr: "Contractions à l'oral", descDarija: "كيفاش الفرنسيين كيختصرو الكلمات ملي كيهضرو بسرعة في الحياة اليومية.", descEn: "How French speakers shorten words when they speak fast in daily life." },
  { id: "friends", titleDarija: "مع الصحاب", titleEn: "With friends", titleFr: "Entre amis", descDarija: "كلام دافئ وبسيط مع الصحاب والناس اللي قراب منك.", descEn: "Warm, simple talk with friends and people close to you." },
  { id: "street-transport", titleDarija: "في الزنقة والنقل", titleEn: "Street and transport", titleFr: "Rue et transports", descDarija: "تسول على الطريق، تركب القطار والحافلة، وتتحرك في المدينة بلا خوف.", descEn: "Ask the way, take the train and bus, and move around the city without fear." },
  { id: "shops-money", titleDarija: "في المحلات والفلوس", titleEn: "Shops and money", titleFr: "Magasins et argent", descDarija: "تشري، تسول على الثمن، وتخلص في السوق والمحلات.", descEn: "Buy things, ask the price, and pay in markets and shops." },
  { id: "work", titleDarija: "في الخدمة مع الزملاء", titleEn: "At work with colleagues", titleFr: "Au travail", descDarija: "كلام المطبخ والفندق والتوصيل والمخزن مع الناس اللي خدامين معاك.", descEn: "Kitchen, hotel, delivery and warehouse talk with the people who work with you." },
  { id: "phone-messages", titleDarija: "في الهاتف والرسائل", titleEn: "Phone and messages", titleFr: "Téléphone et messages", descDarija: "المكالمات والرسائل القصيرة والاختصارات اللي كتكتب بين الصحاب.", descEn: "Calls, short messages and the shortcuts people write between friends." },
  { id: "slang-verlan", titleDarija: "كلمات الشباب والكلام المقلوب", titleEn: "Slang and verlan", titleFr: "Argot et verlan", descDarija: "كلمات الشباب وبعض الكلمات المقلوبة، تفهمها وتحذر ملي تقولها.", descEn: "Youth words and some reversed words: understand them and be careful saying them." },
  { id: "arabic-youth", titleDarija: "كلمات من العربية عند الشباب", titleEn: "Arabic-origin youth words", titleFr: "Mots d'origine arabe", descDarija: "كلمات أصلها من العربية وولات معروفة عند الشباب، بمعناها وباحترام أصلها.", descEn: "Words that come from Arabic and became known among young people, with their meaning and respect for their origin." },
  { id: "conflict", titleDarija: "المشاكل والتهدئة", titleEn: "Conflict and calming down", titleFr: "Conflits et apaisement", descDarija: "تفهم الكلام القاصح بلا ما تقولو، وتجاوب بهدوء وتخرج من المشكل بسلام.", descEn: "Understand harsh words without saying them, answer calmly and leave trouble in peace." },
];
export interface StreetPhrase { id: string; category: StreetCategoryId; safe: string; street: string; register: StreetRegister; meaningDarija: string; meaningEn: string; whenDarija: string; whenEn: string; example: string; level: "A1"|"A2"|"B1" }
// Compact rows: [category, safe, street, register, meaningDarija, meaningEn, whenDarija, whenEn, example, level]
type StreetRow = [StreetCategoryId, string, string, StreetRegister, string, string, string, string, string, "A1"|"A2"|"B1"];
const streetRows: StreetRow[] = [
  // reactions
  ["reactions", "Vraiment ?", "Ah bon ?", "safe", "بصح؟ واش هاد الشي صحيح؟", "Really? Is that true?", "ملي كتسمع خبر جديد وكتبغي تأكد. هادي آمنة وتقدر تقولها مع أي واحد.", "When you hear new information and want to check it. This is safe to say to anyone.", "Ah bon ? Il vient demain ?", "A1"],
  ["reactions", "Je suis d'accord", "Carrément", "street", "متافق معاك بزاف، بلا شك.", "I totally agree, for sure.", "مع الصحاب ملي كيعجبك الرأي ديالهم. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you like their opinion. Say it only with friends and people close to you, not with a manager.", "Carrément, c'est une bonne idée.", "A2"],
  ["reactions", "C'est incroyable", "C'est ouf", "street", "هاد الشي ما كيتصدقش، قوي بزاف.", "That is unbelievable, really strong.", "مع الصحاب ملي كتتعجب من شي حاجة كبيرة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when something amazes you. Say it only with friends and people close to you, not with a manager.", "C'est ouf, ce match !", "A2"],
  ["reactions", "Ce n'est pas possible", "C'est pas possible !", "safe", "ما يمكنش، هاد الشي صعيب يتصدق.", "That cannot be, it is hard to believe.", "ملي كتسمع خبر خايب ولا مفاجئ. هادي آمنة وتقدر تقولها مع أي واحد.", "When you hear bad or surprising news. This is safe to say to anyone.", "C'est pas possible, encore en retard !", "A1"],
  ["reactions", "Je suis fatigué", "Je suis crevé", "street", "أنا عيان بزاف وبغيت نرتاح.", "I am very tired and want to rest.", "مع الصحاب من بعد نهار طويل. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends after a long day. Say it only with friends and people close to you, not with a manager.", "Je suis crevé, je rentre chez moi.", "A2"],
  ["reactions", "J'ai très faim", "Je crève la dalle", "street", "عندي جوع كبير وبغيت ناكل دابا.", "I am very hungry and want to eat now.", "مع الصحاب قبل الماكلة، فيها شوية ديال المبالغة والضحك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends before eating, with exaggeration and humour. Say it only with friends and people close to you, not with a manager.", "Je crève la dalle, on mange ?", "B1"],
  ["reactions", "C'est très bien", "C'est top", "safe", "هاد الشي مزيان بزاف.", "That is very good.", "ملي كيعجبك شي عمل ولا شي خبر مزيان. هادي آمنة وتقدر تقولها مع أي واحد.", "When you like something or hear good news. This is safe to say to anyone.", "C'est top, merci beaucoup !", "A1"],
  ["reactions", "C'est mauvais", "C'est pourri", "street", "هاد الشي خايب وما عندو حتى قيمة.", "That is bad and worth nothing.", "مع الصحاب على فيلم ولا ماكلة ما عجباتكش، ماشي على خدمة واحد. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about a film or food you dislike, not about someone's work. Say it only with friends and people close to you, not with a manager.", "Ce film est pourri, on arrête.", "B1"],
  ["reactions", "Je ne sais pas", "Je sais pas", "safe", "ما عارفش الجواب.", "I do not know the answer.", "في الكلام اليومي كيحيدو كلمة النفي الأولى. هادي آمنة وتقدر تقولها مع أي واحد.", "In daily speech people drop the first negative word. This is safe to say to anyone.", "Je sais pas, demande à Lina.", "A1"],
  ["reactions", "Je ne comprends pas", "Je pige pas", "street", "ما فهمتش شنو تقال.", "I did not understand what was said.", "مع الصحاب ملي الشرح صعيب عليك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when an explanation is hard for you. Say it only with friends and people close to you, not with a manager.", "Je pige pas, explique encore.", "A2"],
  ["reactions", "Attends un moment", "Attends, attends", "safe", "صبر شوية قبل ما تكمل.", "Wait a little before going on.", "ملي كتبغي توقف الكلام وتفكر. هادي آمنة وتقدر تقولها مع أي واحد.", "When you want to pause and think. This is safe to say to anyone.", "Attends, attends, je réfléchis.", "A1"],
  ["reactions", "Doucement", "Mollo", "understand", "بشوية، بلا عجلة وبلا قوة.", "Slowly, without hurry or force.", "غادي تسمعها عند الشباب، وفهمها بلا ما تقولها للمسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "You will hear it from young people; understand it without saying it to a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "Mollo, on a le temps.", "B1"],
  ["reactions", "Bien sûr", "Évidemment", "safe", "بطبيعة الحال، هاد الشي واضح.", "Of course, that is obvious.", "ملي الجواب واضح وما فيه حتى شك. هادي آمنة وتقدر تقولها مع أي واحد.", "When the answer is clear and certain. This is safe to say to anyone.", "Évidemment, je viens avec toi.", "A2"],
  ["reactions", "Pas de problème", "Pas de souci", "safe", "ما كاين حتى مشكل، مرحبا بيك.", "No problem, you are welcome.", "من بعد ما واحد كيشكرك ولا كيطلب السماح. هادي آمنة وتقدر تقولها مع أي واحد.", "After someone thanks you or apologises. This is safe to say to anyone.", "Pas de souci, c'est normal.", "A1"],
  ["reactions", "C'est dommage", "Dommage...", "safe", "خسارة، كنت كنتمنى نتيجة أخرى.", "That is a shame, I hoped for another result.", "ملي شي حاجة مزيانة ما كملاتش. هادي آمنة وتقدر تقولها مع أي واحد.", "When something good does not work out. This is safe to say to anyone.", "Dommage, il pleut aujourd'hui.", "A1"],
  ["reactions", "Quelle chance !", "T'as de la chance !", "safe", "عندك الزهر في هاد المرة.", "You are lucky this time.", "ملي صاحبك كيربح ولا كيلقى شي حاجة مزيانة. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend wins or finds something good. This is safe to say to anyone.", "T'as de la chance, c'est gratuit !", "A1"],
  ["reactions", "Je suis content", "Je suis trop content", "safe", "أنا فرحان بزاف.", "I am very happy.", "هنا كلمة الزيادة كتعني بزاف في كلام الشباب. هادي آمنة وتقدر تقولها مع أي واحد.", "Here the extra word means very in youth speech. This is safe to say to anyone.", "Je suis trop content de te voir.", "A1"],
  ["reactions", "Ça m'agace", "Ça m'énerve", "safe", "هاد الشي كيقلقني وكيعصبني.", "That annoys and angers me.", "ملي الضجيج ولا التأخير كيضايقك. هادي آمنة وتقدر تقولها مع أي واحد.", "When noise or delay bothers you. This is safe to say to anyone.", "Ça m'énerve, ce bruit !", "A2"],
  ["reactions", "Ça m'agace beaucoup", "Ça me saoule", "understand", "هاد الشي عياني وقلقني بزاف.", "That really tires and annoys me.", "كلمة قاصحة شوية، فهمها وما تقولهاش للمسؤول ولا لواحد كبير عليك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "A rather harsh word: understand it, do not say it to a manager or an elder. Only understand it if you hear it; do not say it to a manager or a stranger.", "Ça me saoule, ce retard.", "B1"],
  ["reactions", "Je ne m'y attendais pas", "Je m'y attendais pas", "street", "ما كنتش كنتسنى هاد المفاجأة.", "I was not expecting that surprise.", "ملي كيوقع شي حاجة بلا ما تكون مستعد ليها. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "When something happens without you expecting it. Say it only with friends and people close to you, not with a manager.", "Je m'y attendais pas, quelle surprise !", "A2"],
  ["reactions", "Sérieusement ?", "Sans rire ?", "street", "واش كتهضر بصح ولا غير كتضحك؟", "Are you serious or just joking?", "مع الصحاب ملي الخبر كيبان غريب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when news sounds strange. Say it only with friends and people close to you, not with a manager.", "Sans rire ? Il a dit ça ?", "A2"],
  ["reactions", "Tu plaisantes ?", "Tu rigoles ?", "safe", "واش غير كتضحك معايا؟", "Are you just joking with me?", "ملي ما كتصدقش شنو سمعتي وكتبغي تأكد بالضحك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you cannot believe what you heard and check with humour. This is safe to say to anyone.", "Tu rigoles ? C'est trop cher !", "A1"],
  ["reactions", "C'est drôle", "C'est marrant", "safe", "هاد الشي كيضحك.", "That is funny.", "على قصة ولا موقف فيه الضحك. هادي آمنة وتقدر تقولها مع أي واحد.", "About a funny story or moment. This is safe to say to anyone.", "C'est marrant, ton histoire !", "A1"],
  ["reactions", "Je suis désolé", "Désolé, vraiment", "safe", "سمح ليا، أنا آسف من قلبي.", "Forgive me, I am truly sorry.", "ملي كتغلط وكتبغي تصلح الغلط. هادي آمنة وتقدر تقولها مع أي واحد.", "When you make a mistake and want to fix it. This is safe to say to anyone.", "Désolé, vraiment, c'est ma faute.", "A1"],
  ["reactions", "Félicitations", "Bravo, bien joué", "safe", "أحسنت، خدمتي مزيان ونجحتي.", "Well done, you did well and succeeded.", "ملي صاحبك كينجح في شي حاجة. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend succeeds at something. This is safe to say to anyone.", "Bravo, bien joué, tu as gagné !", "A1"],
  ["reactions", "Bonne chance", "Bon courage", "safe", "الله يعاونك ويقويك في هاد الشي الصعيب.", "Good luck and strength for this hard thing.", "قبل الخدمة ولا قبل مقابلة الخدمة. هادي آمنة وتقدر تقولها مع أي واحد.", "Before work or before a job interview. This is safe to say to anyone.", "Bon courage pour demain !", "A1"],
  ["reactions", "Ça va aller", "T'inquiète, ça va aller", "street", "ما تخافش، الأمور غادي تتصلح.", "Do not worry, things will get better.", "كتهدن بيها صاحبك ملي كيكون قلقان. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "You calm your friend with it when he is worried. Say it only with friends and people close to you, not with a manager.", "T'inquiète, ça va aller, respire.", "A2"],
  ["reactions", "Ce n'est pas grave", "C'est pas grave", "safe", "ماشي مشكل كبير، ما تقلقش.", "It is not a big problem, do not worry.", "ملي واحد كيعتذر على غلط صغير. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone apologises for a small mistake. This is safe to say to anyone.", "C'est pas grave, ça arrive.", "A1"],
  ["reactions", "Tu as raison", "T'as raison", "safe", "كلامك صحيح وأنا متافق معاك.", "You are right and I agree with you.", "ملي صاحبك كيقول شي حاجة صحيحة. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend says something true. This is safe to say to anyone.", "T'as raison, on part maintenant.", "A1"],
  ["reactions", "Tu as tort", "T'as tort", "street", "كلامك ماشي صحيح في هاد المرة.", "You are wrong this time.", "قولها بلطف مع الصحاب، حيت تقدر تجرح. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "Say it gently with friends, because it can hurt. Say it only with friends and people close to you, not with a manager.", "T'as tort, regarde bien.", "A2"],
  ["reactions", "C'est bizarre", "C'est bizarre, là", "safe", "هاد الشي غريب وما مفهومش.", "That is strange and hard to understand.", "ملي كتشوف موقف ما عادي. هادي آمنة وتقدر تقولها مع أي واحد.", "When you see an unusual situation. This is safe to say to anyone.", "C'est bizarre, là, il répond pas.", "A2"],
  ["reactions", "J'en ai assez", "J'en ai marre", "street", "صافي، عييت من هاد الشي وما بقيتش قادر نتحمل.", "Enough, I am tired of this and cannot take it.", "مع الصحاب ملي كيتعاود نفس المشكل. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when the same problem repeats. Say it only with friends and people close to you, not with a manager.", "J'en ai marre de ce bruit.", "A2"],
  // contractions
  ["contractions", "Je suis", "Chuis", "street", "أنا، ولكن مختصرة في الهضرة السريعة.", "I am, shortened in fast speech.", "غادي تسمعها بزاف عند الشباب، وفي مقابلة الخدمة قول الصيغة الكاملة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "You will hear it a lot from young people; in a job interview use the full form. Say it only with friends and people close to you, not with a manager.", "Chuis prêt, on y va ?", "A2"],
  ["contractions", "Je ne sais pas", "Chais pas", "street", "ما عارفش، مختصرة بزاف في الهضرة.", "I do not know, very shortened in speech.", "مع الصحاب غير، وماشي في الكتابة الرسمية. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends only, not in formal writing. Say it only with friends and people close to you, not with a manager.", "Chais pas, demande à Karim.", "A2"],
  ["contractions", "Tu as", "T'as", "safe", "عندك، مختصرة في الهضرة اليومية.", "You have, shortened in daily speech.", "كلام عادي بين الناس في الحياة اليومية. هادي آمنة وتقدر تقولها مع أي واحد.", "Normal talk between people in daily life. This is safe to say to anyone.", "T'as ton ticket ?", "A1"],
  ["contractions", "Tu es", "T'es", "safe", "أنت، مختصرة في الهضرة اليومية.", "You are, shortened in daily speech.", "كلام عادي ملي كتسول صاحبك فين هو. هادي آمنة وتقدر تقولها مع أي واحد.", "Normal talk when you ask your friend where he is. This is safe to say to anyone.", "T'es où, là ?", "A1"],
  ["contractions", "Il y a", "Y'a", "safe", "كاين، مختصرة في الهضرة اليومية.", "There is, shortened in daily speech.", "ملي كتقول بلي شي حاجة موجودة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you say something exists. This is safe to say to anyone.", "Y'a du pain à la maison.", "A1"],
  ["contractions", "Il faut", "Faut", "safe", "خاص ولا ضروري، بلا كلمة البداية.", "Must, without the first word.", "في الأوامر اليومية الخفيفة مع الزملاء. هادي آمنة وتقدر تقولها مع أي واحد.", "In light daily instructions with colleagues. This is safe to say to anyone.", "Faut partir maintenant.", "A1"],
  ["contractions", "Je vais", "J'vais", "safe", "غادي نمشي ولا غادي ندير، مختصرة.", "I am going, shortened.", "ملي كتهضر بسرعة على شنو غادي تدير. هادي آمنة وتقدر تقولها مع أي واحد.", "When you speak fast about what you will do. This is safe to say to anyone.", "J'vais au marché.", "A1"],
  ["contractions", "Je ne peux pas", "J'peux pas", "safe", "ما نقدرش ندير هاد الشي.", "I cannot do that.", "ملي كترفض بلطف ولا كتشرح بلي ما قادرش. هادي آمنة وتقدر تقولها مع أي واحد.", "When you refuse politely or explain you cannot. This is safe to say to anyone.", "J'peux pas venir ce soir.", "A1"],
  ["contractions", "Ce n'est pas", "C'est pas", "safe", "ماشي، في النفي اليومي.", "It is not, in daily negation.", "كلام عادي في الزنقة والمحلات. هادي آمنة وتقدر تقولها مع أي واحد.", "Normal talk in the street and shops. This is safe to say to anyone.", "C'est pas loin, t'inquiète.", "A1"],
  ["contractions", "Je te dis", "J'te dis", "street", "كنقول ليك، مختصرة بين الصحاب.", "I am telling you, shortened between friends.", "مع الصحاب ملي كتأكد على شي خبر. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you insist on news. Say it only with friends and people close to you, not with a manager.", "J'te dis, c'est vrai !", "A2"],
  ["contractions", "Qu'est-ce que tu fais ?", "Tu fais quoi ?", "safe", "شنو كتدير دابا؟", "What are you doing now?", "سؤال عادي في الهاتف ومع الصحاب. هادي آمنة وتقدر تقولها مع أي واحد.", "A normal question on the phone and with friends. This is safe to say to anyone.", "Tu fais quoi ce soir ?", "A1"],
  ["contractions", "Où es-tu ?", "T'es où ?", "safe", "فين أنت دابا؟", "Where are you now?", "ملي كتقلب على صاحبك في المحطة ولا الزنقة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you look for your friend at the station or in the street. This is safe to say to anyone.", "T'es où ? Je suis devant.", "A1"],
  ["contractions", "Je ne veux pas", "J'veux pas", "safe", "ما بغيتش هاد الشي.", "I do not want that.", "ملي كترفض شي حاجة بلا قسوة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you refuse something without harshness. This is safe to say to anyone.", "J'veux pas de café, merci.", "A1"],
  ["contractions", "Tu ne sais pas", "Tu sais pas", "safe", "أنت ما عارفش.", "You do not know.", "في النفي اليومي كيحيدو كلمة النفي الأولى. هادي آمنة وتقدر تقولها مع أي واحد.", "In daily negation the first negative word is dropped. This is safe to say to anyone.", "Tu sais pas où il est ?", "A1"],
  ["contractions", "Je t'appelle", "J't'appelle", "street", "غادي نعيط ليك في الهاتف.", "I will call you on the phone.", "مع الصحاب في آخر المكالمة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends at the end of a call. Say it only with friends and people close to you, not with a manager.", "J't'appelle demain matin.", "A2"],
  ["contractions", "Il n'y a pas", "Y'a pas", "safe", "ما كاينش، مختصرة في الهضرة.", "There is not, shortened in speech.", "ملي شي حاجة سالات ولا ما موجوداش. هادي آمنة وتقدر تقولها مع أي واحد.", "When something is finished or missing. This is safe to say to anyone.", "Y'a pas de lait, désolé.", "A1"],
  ["contractions", "Ce n'est rien", "C'est rien", "safe", "ما كاين والو، ماشي مشكل.", "It is nothing, no problem.", "ملي واحد كيشكرك على مساعدة صغيرة. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone thanks you for small help. This is safe to say to anyone.", "C'est rien, avec plaisir.", "A1"],
  ["contractions", "Je n'ai pas", "J'ai pas", "safe", "ما عنديش هاد الشي.", "I do not have that.", "في النفي اليومي العادي. هادي آمنة وتقدر تقولها مع أي واحد.", "In normal daily negation. This is safe to say to anyone.", "J'ai pas de monnaie.", "A1"],
  ["contractions", "Tu n'as pas", "T'as pas", "safe", "ما عندكش هاد الشي.", "You do not have that.", "ملي كتسول صاحبك على شي حاجة ناقصة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you ask your friend about something missing. This is safe to say to anyone.", "T'as pas vu mon sac ?", "A1"],
  ["contractions", "Je ne suis pas", "Chuis pas", "street", "أنا ماشي، مختصرة بزاف.", "I am not, very shortened.", "مع الصحاب غير، وماشي مع المسؤول. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends only, not with a manager. Say it only with friends and people close to you, not with a manager.", "Chuis pas prêt, attends.", "A2"],
  ["contractions", "Où allons-nous ?", "On va où ?", "safe", "فين غادي نمشيو؟", "Where are we going?", "ملي كتختارو الطريق ولا المكان بجوج. هادي آمنة وتقدر تقولها مع أي واحد.", "When you choose the way or place together. This is safe to say to anyone.", "On va où, là ?", "A1"],
  ["contractions", "Qu'est-ce que c'est ?", "C'est quoi, ça ?", "safe", "شنو هاد الشي؟", "What is that thing?", "ملي كتشوف شي حاجة جديدة عليك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you see something new to you. This is safe to say to anyone.", "C'est quoi, ça, sur la table ?", "A1"],
  ["contractions", "Tu as vu ?", "T'as vu ?", "safe", "واش شفتي هاد الشي؟", "Did you see that?", "ملي كتوري صاحبك شي حاجة مهمة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you show your friend something important. This is safe to say to anyone.", "T'as vu le prix ? C'est cher.", "A1"],
  ["contractions", "Je ne comprends pas", "J'comprends pas", "safe", "ما فهمتش الشرح.", "I do not understand the explanation.", "تقدر تقولها وتزيد طلب الشرح بلطف. هادي آمنة وتقدر تقولها مع أي واحد.", "You can say it and politely ask for an explanation. This is safe to say to anyone.", "J'comprends pas, tu peux répéter ?", "A1"],
  ["contractions", "Il fait froid", "I fait froid", "street", "الجو بارد، وكلمة البداية مختصرة في النطق.", "It is cold, with the first word shortened in pronunciation.", "غادي تسمعها في الهضرة السريعة، وفهمها قبل ما تقولها. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "You will hear it in fast speech; understand it before saying it. Say it only with friends and people close to you, not with a manager.", "I fait froid ce matin.", "A2"],
  ["contractions", "Elle ne vient pas", "Elle vient pas", "safe", "هي ما غاديش تجي.", "She is not coming.", "في النفي اليومي العادي. هادي آمنة وتقدر تقولها مع أي واحد.", "In normal daily negation. This is safe to say to anyone.", "Elle vient pas ce soir.", "A1"],
  ["contractions", "Ils sont là", "I sont là", "street", "هما كاينين هنا، وكلمة البداية مختصرة في النطق.", "They are here, with the first word shortened in pronunciation.", "في الهضرة السريعة بين الصحاب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "In fast speech between friends. Say it only with friends and people close to you, not with a manager.", "I sont là, devant la gare.", "A2"],
  ["contractions", "Nous y allons", "Nous, on y va", "safe", "حنا غادي نمشيو، بصيغة قريبة من الهضرة.", "We are going, in a spoken form.", "ملي كتقررو تمشيو بجوج ولا في مجموعة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you decide to go together or in a group. This is safe to say to anyone.", "Nous, on y va, allez !", "A1"],
  ["contractions", "Allez, vas-y", "Allez, vas-y, fonce", "street", "يالله، تحرك بلا خوف.", "Come on, move without fear.", "كتشجع بيها صاحبك قبل ما يبدا شي حاجة صعيبة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "You encourage your friend before something hard. Say it only with friends and people close to you, not with a manager.", "Allez, vas-y, fonce, tu peux le faire !", "A2"],
  ["contractions", "J'arrive tout de suite", "J'arrive, deux secondes", "safe", "أنا جاي دابا، صبر غير شوية.", "I am coming now, wait just a little.", "ملي صاحبك كيتسناك قريب منك. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend is waiting near you. This is safe to say to anyone.", "J'arrive, deux secondes !", "A1"],
  ["contractions", "Je suis en train de travailler", "Chuis en train de bosser", "street", "أنا خدام دابا في هاد اللحظة.", "I am working right now.", "مع الصحاب على الخدمة، وماشي في مقابلة الخدمة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about work, not in a job interview. Say it only with friends and people close to you, not with a manager.", "Chuis en train de bosser, rappelle-moi.", "B1"],
  ["contractions", "Tu veux venir ?", "Tu veux venir ou pas ?", "street", "واش بغيتي تجي معانا ولا لا؟", "Do you want to come with us or not?", "مع الصحاب ملي كتسناو الجواب بسرعة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you wait for a quick answer. Say it only with friends and people close to you, not with a manager.", "Tu veux venir ou pas ? On part.", "A2"],
  // friends
  ["friends", "Salut, comment vas-tu ?", "Salut, ça va ou quoi ?", "street", "سلام، لاباس عليك ولا شنو؟", "Hi, are you well or what?", "تحية ضاحكة بين الصحاب القراب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "A joking greeting between close friends. Say it only with friends and people close to you, not with a manager.", "Salut, ça va ou quoi ?", "A2"],
  ["friends", "Comment vas-tu ?", "Ça va, toi ?", "safe", "لاباس عليك أنت؟", "Are you well?", "من بعد ما صاحبك سول عليك وكترجع ليه السؤال. هادي آمنة وتقدر تقولها مع أي واحد.", "After your friend asks about you and you return the question. This is safe to say to anyone.", "Moi ça va. Ça va, toi ?", "A1"],
  ["friends", "Quoi de neuf ?", "Alors, raconte !", "street", "يالله، عاود ليا شنو وقع.", "Come on, tell me what happened.", "ملي صاحبك عندو خبر جديد وكتبغي تسمعو. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "When your friend has news and you want to hear it. Say it only with friends and people close to you, not with a manager.", "Alors, raconte ! Ton travail ?", "A2"],
  ["friends", "Tu viens avec nous ?", "Tu viens ou pas ?", "street", "واش غادي تجي معانا ولا لا؟", "Are you coming with us or not?", "ملي المجموعة كتتسنى الجواب قبل ما تتحرك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "When the group waits for the answer before moving. Say it only with friends and people close to you, not with a manager.", "Tu viens ou pas ? On est en retard.", "A1"],
  ["friends", "On se voit demain", "On se capte demain", "street", "غادي نتلاقاو غدا ونهضرو.", "We will meet tomorrow and talk.", "مع الصحاب في آخر النهار. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends at the end of the day. Say it only with friends and people close to you, not with a manager.", "On se capte demain après le travail.", "A2"],
  ["friends", "À plus tard", "À plus !", "safe", "حتى من بعد، غادي نتلاقاو مرة أخرى.", "See you later, we will meet again.", "وداع خفيف مع الصحاب والزملاء. هادي آمنة وتقدر تقولها مع أي واحد.", "A light goodbye with friends and colleagues. This is safe to say to anyone.", "À plus ! Bonne journée.", "A1"],
  ["friends", "À tout à l'heure", "À toute !", "street", "حتى بعد شوية، في نفس النهار.", "See you in a little while, the same day.", "مع الصحاب ملي غادي ترجعو تلاقاو قريب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you will meet again soon. Say it only with friends and people close to you, not with a manager.", "À toute ! Je reviens à midi.", "A2"],
  ["friends", "Bonne soirée", "Bonne soirée, profite bien", "safe", "ليلة سعيدة، استمتع بوقتك.", "Have a good evening, enjoy your time.", "ملي صاحبك خارج يرتاح ولا يحتفل. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend goes out to rest or celebrate. This is safe to say to anyone.", "Bonne soirée, profite bien !", "A1"],
  ["friends", "Tu me manques", "Tu me manques trop", "safe", "توحشتك بزاف.", "I miss you a lot.", "مع واحد قريب منك ما شفتيهش من زمان. هادي آمنة وتقدر تقولها مع أي واحد.", "With someone close you have not seen for a long time. This is safe to say to anyone.", "Tu me manques trop, appelle-moi.", "A2"],
  ["friends", "Tu es un vrai ami", "T'es un vrai ami", "safe", "أنت صاحب حقيقي وكنثق فيك.", "You are a true friend and I trust you.", "من بعد ما صاحبك عاونك في وقت صعيب. هادي آمنة وتقدر تقولها مع أي واحد.", "After your friend helped you in a hard time. This is safe to say to anyone.", "Merci, t'es un vrai ami.", "A1"],
  ["friends", "Merci beaucoup", "Merci, t'es au top", "street", "شكرا بزاف، أنت رائع.", "Thank you very much, you are great.", "مع الصحاب من بعد مساعدة كبيرة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends after big help. Say it only with friends and people close to you, not with a manager.", "Merci, t'es au top !", "A2"],
  ["friends", "De rien", "De rien, normal", "street", "ما كاين حتى مشكل، هاد الشي عادي بين الصحاب.", "No problem, that is normal between friends.", "من بعد ما صاحبك كيشكرك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "After your friend thanks you. Say it only with friends and people close to you, not with a manager.", "De rien, normal, on est amis.", "A2"],
  ["friends", "Excuse-moi", "Pardon, excuse-moi", "safe", "سمح ليا على الغلط ديالي.", "Forgive me for my mistake.", "ملي كتوصل معطل ولا كتغلط مع صاحبك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you arrive late or make a mistake with your friend. This is safe to say to anyone.", "Pardon, excuse-moi, je suis en retard.", "A1"],
  ["friends", "Tu es libre ce soir ?", "T'es libre ce soir ?", "safe", "واش أنت مسالي هاد الليلة؟", "Are you free this evening?", "ملي كتبغي تعرض على صاحبك يخرج معاك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you want to invite your friend out. This is safe to say to anyone.", "T'es libre ce soir ? On mange ensemble ?", "A1"],
  ["friends", "On mange ensemble ?", "On se fait un truc à manger ?", "street", "واش ناكلو شي حاجة بجوج؟", "Shall we eat something together?", "مع الصحاب ملي الجوع كيبدا والوقت مناسب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when hunger starts and the time is right. Say it only with friends and people close to you, not with a manager.", "On se fait un truc à manger ?", "A2"],
  ["friends", "Je suis à la maison", "Je suis posé chez moi", "street", "أنا في الدار ومرتاح بلا ما نتحرك.", "I am at home resting without moving.", "مع الصحاب في الليل من بعد الخدمة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends at night after work. Say it only with friends and people close to you, not with a manager.", "Je suis posé chez moi, je me repose.", "A2"],
  ["friends", "Je me repose", "Je suis posé", "street", "أنا كنرتاح وما كندير حتى حاجة صعيبة.", "I am resting and doing nothing hard.", "ملي كتجاوب صاحبك على شنو كتدير. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "When you answer your friend about what you are doing. Say it only with friends and people close to you, not with a manager.", "Je suis posé, je regarde un film.", "A2"],
  ["friends", "Viens chez moi", "Passe chez moi", "safe", "أجي عندي للدار ملي تكون قريب.", "Come to my home when you are near.", "دعوة خفيفة لصاحب قريب من الحومة. هادي آمنة وتقدر تقولها مع أي واحد.", "A light invitation to a friend near the neighbourhood. This is safe to say to anyone.", "Passe chez moi demain, d'accord ?", "A1"],
  ["friends", "Je te raccompagne", "Je te dépose", "safe", "غادي نوصلك حتى لمكانك.", "I will take you to your place.", "ملي الليل طاح وصاحبك بعيد على دارو. هادي آمنة وتقدر تقولها مع أي واحد.", "When night falls and your friend is far from home. This is safe to say to anyone.", "Je te dépose, monte.", "A2"],
  ["friends", "Fais attention à toi", "Prends soin de toi", "safe", "تهلا في راسك وحافظ على صحتك.", "Take care of yourself and your health.", "وداع دافئ مع واحد كتبغيه. هادي آمنة وتقدر تقولها مع أي واحد.", "A warm goodbye to someone you care about. This is safe to say to anyone.", "Prends soin de toi, à bientôt.", "A1"],
  ["friends", "Bon anniversaire", "Bon anniv' !", "street", "عيد ميلاد سعيد، بصيغة مختصرة.", "Happy birthday, in a shortened form.", "في الرسائل ومع الصحاب في نهار العيد ديالهم. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "In messages and with friends on their birthday. Say it only with friends and people close to you, not with a manager.", "Bon anniv' ! On fête ça ?", "A2"],
  ["friends", "Tu as l'air fatigué", "T'as l'air crevé", "street", "كيبان عليك العياء بزاف.", "You look very tired.", "ملي صاحبك خدم بزاف وكيبان عيان. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "When your friend worked a lot and looks tired. Say it only with friends and people close to you, not with a manager.", "T'as l'air crevé, repose-toi.", "A2"],
  ["friends", "Raconte-moi", "Vas-y, raconte", "street", "يالله، عاود ليا القصة كاملة.", "Come on, tell me the whole story.", "ملي كتبغي تسمع شنو وقع لصاحبك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "When you want to hear what happened to your friend. Say it only with friends and people close to you, not with a manager.", "Vas-y, raconte, je t'écoute.", "A1"],
  ["friends", "Je plaisante", "Je rigole", "safe", "غير كنضحك معاك، ماشي بصح.", "I am only joking with you, not serious.", "من بعد ما كتقول شي حاجة مضحكة وكتخاف تتفهم غلط. هادي آمنة وتقدر تقولها مع أي واحد.", "After a funny remark you fear may be misunderstood. This is safe to say to anyone.", "Je rigole, t'inquiète pas.", "A1"],
  ["friends", "Ne t'inquiète pas", "T'inquiète", "street", "ما تخافش وما تقلقش.", "Do not worry.", "كتهدن بيها صاحبك ملي كيكون خايف. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "You calm your friend with it when he is afraid. Say it only with friends and people close to you, not with a manager.", "T'inquiète, je suis là.", "A2"],
  ["friends", "Je suis là pour toi", "Je suis là, t'inquiète", "street", "أنا حداك وغادي نعاونك، ما تخافش.", "I am beside you and will help, do not worry.", "ملي صاحبك كيمر من وقت صعيب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "When your friend goes through a hard time. Say it only with friends and people close to you, not with a manager.", "Je suis là, t'inquiète, on va trouver.", "A2"],
  ["friends", "On reste en contact", "On se tient au courant", "safe", "غادي نبقاو نهضرو ونعلمو بعضياتنا بالأخبار.", "We will keep talking and share news.", "في آخر لقاء قبل ما يتفرقو الصحاب. هادي آمنة وتقدر تقولها مع أي واحد.", "At the end of a meeting before friends part. This is safe to say to anyone.", "On se tient au courant, d'accord ?", "A2"],
  ["friends", "Appelle-moi", "Sonne-moi", "understand", "عيط ليا في الهاتف.", "Call me on the phone.", "كلمة قديمة شوية عند بعض الناس، فهمها وما تحتاجش تقولها. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "A slightly old word from some people; understand it, you do not need to say it. Only understand it if you hear it; do not say it to a manager or a stranger.", "Sonne-moi quand tu arrives.", "B1"],
  ["friends", "Je pars", "Je file", "street", "أنا غادي نمشي دابا بسرعة.", "I am leaving now quickly.", "مع الصحاب ملي الوقت سالا وخاصك تمشي. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when time is over and you must go. Say it only with friends and people close to you, not with a manager.", "Je file, je suis en retard !", "A2"],
  ["friends", "Je rentre chez moi", "Je rentre, je suis mort", "street", "غادي نرجع للدار حيت عييت بزاف.", "I am going home because I am very tired.", "هنا كلمة الموت غير مبالغة على العياء، ماشي بصح. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "Here the death word is only exaggeration about tiredness, not real. Say it only with friends and people close to you, not with a manager.", "Je rentre, je suis mort de fatigue.", "B1"],
  ["friends", "À demain", "À demain, repose-toi", "safe", "حتى غدا، وارتاح مزيان.", "See you tomorrow, and rest well.", "وداع في الليل مع صاحب عيان. هادي آمنة وتقدر تقولها مع أي واحد.", "A night goodbye to a tired friend. This is safe to say to anyone.", "À demain, repose-toi bien.", "A1"],
  ["friends", "Tu veux un café ?", "Un café, ça te dit ?", "safe", "واش بغيتي قهوة معايا؟", "Do you want a coffee with me?", "دعوة خفيفة في الصباح ولا من بعد الخدمة. هادي آمنة وتقدر تقولها مع أي واحد.", "A light invitation in the morning or after work. This is safe to say to anyone.", "Un café, ça te dit ?", "A1"],
  // street-transport
  ["street-transport", "Excusez-moi, où est la gare ?", "Pardon, c'est où, la gare ?", "safe", "سمح ليا، فين كاينة المحطة؟", "Excuse me, where is the station?", "ملي كتسول واحد في الزنقة على الطريق. هادي آمنة وتقدر تقولها مع أي واحد.", "When you ask someone in the street for the way. This is safe to say to anyone.", "Pardon, c'est où, la gare ?", "A1"],
  ["street-transport", "Le train est en retard", "Le train a du retard", "safe", "القطار معطل على الوقت ديالو.", "The train is late.", "في المحطة ملي كتتسنى وكتشوف التأخير. هادي آمنة وتقدر تقولها مع أي واحد.", "At the station when you wait and see the delay. This is safe to say to anyone.", "Le train a du retard, encore.", "A1"],
  ["street-transport", "Je descends ici", "Je descends là", "safe", "غادي نهبط في هاد المكان.", "I am getting off at this place.", "في الحافلة ولا القطار قبل ما توصل. هادي آمنة وتقدر تقولها مع أي واحد.", "On the bus or train before you arrive. This is safe to say to anyone.", "Je descends là, pardon.", "A1"],
  ["street-transport", "Pardon, je peux passer ?", "Pardon, je passe", "safe", "سمح ليا، غادي ندوز من هنا.", "Excuse me, I am passing through here.", "في مكان عامرة بالناس وكتبغي تدوز بلطف. هادي آمنة وتقدر تقولها مع أي واحد.", "In a crowded place when you want to pass politely. This is safe to say to anyone.", "Pardon, je passe, merci.", "A1"],
  ["street-transport", "C'est quel arrêt ?", "On descend à quel arrêt ?", "safe", "في أي محطة غادي نهبطو؟", "At which stop do we get off?", "مع صاحبك في الحافلة وانتوما ما عارفينش الطريق مزيان. هادي آمنة وتقدر تقولها مع أي واحد.", "With your friend on the bus when you do not know the way well. This is safe to say to anyone.", "On descend à quel arrêt ?", "A1"],
  ["street-transport", "Je suis perdu", "Je me suis perdu", "safe", "أنا تالف وما عارفش الطريق.", "I am lost and do not know the way.", "ملي كتضيع في حي جديد وكتطلب المساعدة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you get lost in a new neighbourhood and ask for help. This is safe to say to anyone.", "Je me suis perdu, vous pouvez m'aider ?", "A1"],
  ["street-transport", "C'est loin d'ici ?", "C'est loin, là ?", "safe", "واش هاد المكان بعيدة من هنا؟", "Is that place far from here?", "قبل ما تبدا تمشي على رجليك. هادي آمنة وتقدر تقولها مع أي واحد.", "Before you start walking. This is safe to say to anyone.", "C'est loin, là, le marché ?", "A1"],
  ["street-transport", "C'est à gauche", "C'est à gauche, là", "safe", "الطريق على اليسار، هنا قريب.", "The way is on the left, here nearby.", "ملي كتوري الطريق لواحد تالف. هادي آمنة وتقدر تقولها مع أي واحد.", "When you show the way to someone lost. This is safe to say to anyone.", "C'est à gauche, là, après le pont.", "A1"],
  ["street-transport", "Continuez tout droit", "Continue tout droit", "safe", "كمل نيشان بلا ما تدور.", "Keep going straight without turning.", "مع صاحبك ملي كتمشيو بجوج في الزنقة. هادي آمنة وتقدر تقولها مع أي واحد.", "With your friend when you walk together in the street. This is safe to say to anyone.", "Continue tout droit, c'est là-bas.", "A1"],
  ["street-transport", "Je cherche cette adresse", "Je cherche cette rue", "safe", "كنقلب على هاد الزنقة بالضبط.", "I am looking for this exact street.", "ملي كتسول واحد قريب من المكان اللي بغيتي. هادي آمنة وتقدر تقولها مع أي واحد.", "When you ask someone near the place you want. This is safe to say to anyone.", "Je cherche cette rue, vous connaissez ?", "A1"],
  ["street-transport", "Le bus arrive", "Le bus arrive, vite !", "safe", "الحافلة جاية، تحرك بسرعة.", "The bus is coming, move quickly.", "ملي كتشوف الحافلة من بعيد وصاحبك بعيد عليك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you see the bus far away and your friend is far from you. This is safe to say to anyone.", "Le bus arrive, vite !", "A1"],
  ["street-transport", "J'ai raté le train", "J'ai loupé le train", "street", "مشى عليا القطار وما ركبتش فيه.", "I missed the train and did not get on.", "مع الصحاب من بعد ما كتوصل معطل للمحطة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends after arriving late at the station. Say it only with friends and people close to you, not with a manager.", "J'ai loupé le train, désolé.", "A2"],
  ["street-transport", "Il y a beaucoup de monde", "C'est blindé", "street", "المكان عامرة بزاف بالناس.", "The place is very full of people.", "مع الصحاب في القطار ولا السوق في وقت الزحام. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends on the train or at the market at a busy time. Say it only with friends and people close to you, not with a manager.", "C'est blindé, on attend le prochain.", "A2"],
  ["street-transport", "Il n'y a personne", "Y'a personne", "safe", "ما كاين حتى واحد هنا.", "There is nobody here.", "ملي كتوصل لمكان خاوية وكتتعجب. هادي آمنة وتقدر تقولها مع أي واحد.", "When you arrive at an empty place and are surprised. This is safe to say to anyone.", "Y'a personne, c'est fermé ?", "A1"],
  ["street-transport", "Attention !", "Attention, derrière !", "safe", "رد بالك، كاين خطر وراك.", "Watch out, there is danger behind you.", "ملي واحد غادي يتصادم مع شي حاجة وما شافهاش. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone is about to hit something unseen. This is safe to say to anyone.", "Attention, derrière ! Le vélo !", "A1"],
  ["street-transport", "Laissez passer, s'il vous plaît", "Pardon, laissez passer", "safe", "خليو الطريق يدوز منها الناس، من فضلكم.", "Let people pass, please.", "في باب القطار ملي الناس واقفين في الوسط. هادي آمنة وتقدر تقولها مع أي واحد.", "At the train door when people stand in the middle. This is safe to say to anyone.", "Pardon, laissez passer, merci.", "A1"],
  ["street-transport", "Je monte", "Je monte, pardon", "safe", "غادي نركب دابا، سمح ليا.", "I am getting on now, excuse me.", "ملي كتدخل للحافلة والناس قراب من الباب. هادي آمنة وتقدر تقولها مع أي واحد.", "When you enter the bus and people are near the door. This is safe to say to anyone.", "Je monte, pardon, merci.", "A1"],
  ["street-transport", "Attention aux portes", "Attention, ça ferme !", "safe", "رد بالك، الباب غادي يتسد.", "Watch out, the door is closing.", "في القطار قبل ما يتحرك. هادي آمنة وتقدر تقولها مع أي واحد.", "On the train before it moves. This is safe to say to anyone.", "Attention, ça ferme !", "A1"],
  ["street-transport", "Mon ticket est là", "J'ai mon ticket", "safe", "الورقة ديال الركوب عندي هنا.", "My travel ticket is here with me.", "ملي كيسولك المراقب على ورقة الركوب. هادي آمنة وتقدر تقولها مع أي واحد.", "When the inspector asks for your travel ticket. This is safe to say to anyone.", "J'ai mon ticket, voilà.", "A1"],
  ["street-transport", "Je valide mon ticket", "Je valide, là", "safe", "كنحط الورقة في الآلة قبل ما نركب.", "I put the ticket in the machine before boarding.", "في الحافلة ولا عند باب المحطة. هادي آمنة وتقدر تقولها مع أي واحد.", "On the bus or at the station gate. This is safe to say to anyone.", "Je valide, là, c'est bon.", "A1"],
  ["street-transport", "C'est fermé", "C'est fermé, là", "safe", "هاد المكان مسدودة دابا.", "This place is closed now.", "ملي كتوصل وكتلقى الباب مسدود. هادي آمنة وتقدر تقولها مع أي واحد.", "When you arrive and find the door closed. This is safe to say to anyone.", "C'est fermé, là, on revient demain.", "A1"],
  ["street-transport", "La ligne est bloquée", "C'est bloqué sur la ligne", "safe", "الطريق ديال القطار واقفة وما كتتحركش.", "The train line is stopped and not moving.", "ملي كتسمع خبر التأخير في المحطة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you hear delay news at the station. This is safe to say to anyone.", "C'est bloqué sur la ligne, on marche ?", "A2"],
  ["street-transport", "On y va à pied ?", "On marche ?", "safe", "واش نمشيو على رجلينا؟", "Shall we walk?", "ملي المكان قريبة وما تحتاجش الحافلة. هادي آمنة وتقدر تقولها مع أي واحد.", "When the place is near and you do not need the bus. This is safe to say to anyone.", "On marche ? C'est à cinq minutes.", "A1"],
  ["street-transport", "C'est à cinq minutes", "C'est à cinq minutes à pied", "safe", "المكان قريبة، خمسة ديال الدقائق على الرجلين.", "The place is near, five minutes on foot.", "ملي كتطمن صاحبك بلي الطريق قصيرة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you reassure your friend the way is short. This is safe to say to anyone.", "C'est à cinq minutes à pied, viens.", "A1"],
  ["street-transport", "Je prends le métro, c'est plus rapide", "Je prends le métro, c'est plus vite", "street", "غادي نركب قطار المدينة حيت أسرع.", "I take the city train because it is faster.", "مع الصحاب ملي كتختارو الطريق الأسرع. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you choose the fastest way. Say it only with friends and people close to you, not with a manager.", "Je prends le métro, c'est plus vite.", "A2"],
  ["street-transport", "Il pleut beaucoup", "Il pleut trop", "street", "الشتا كتصب بزاف اليوم.", "It is raining a lot today.", "مع الصحاب ملي كتخرجو وكتلقاو الشتا قوية. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you go out and find heavy rain. Say it only with friends and people close to you, not with a manager.", "Il pleut trop, on attend ici.", "A1"],
  ["street-transport", "Il fait très froid", "Il fait super froid", "safe", "الجو بارد بزاف اليوم.", "It is very cold today.", "في الصباح ملي كتخرج من الدار. هادي آمنة وتقدر تقولها مع أي واحد.", "In the morning when you leave home. This is safe to say to anyone.", "Il fait super froid, mets ton manteau.", "A1"],
  ["street-transport", "On traverse ici", "On traverse là", "safe", "غادي نقطعو الطريق من هنا.", "We cross the road here.", "ملي كتكونو حدا ممر الراجلين. هادي آمنة وتقدر تقولها مع أي واحد.", "When you are near the pedestrian crossing. This is safe to say to anyone.", "On traverse là, attention aux voitures.", "A1"],
  ["street-transport", "Le feu est rouge", "Attends, c'est rouge", "safe", "صبر، الضوء حمر وما تقطعش دابا.", "Wait, the light is red, do not cross now.", "ملي صاحبك غادي يقطع بلا ما يرد البال. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend is about to cross without looking. This is safe to say to anyone.", "Attends, c'est rouge !", "A1"],
  ["street-transport", "Je suis en retard", "Je suis à la bourre", "street", "أنا معطل وخاصني نجري.", "I am late and must hurry.", "مع الصحاب ملي الوقت فاتك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when time has passed you by. Say it only with friends and people close to you, not with a manager.", "Je suis à la bourre, je cours !", "B1"],
  ["street-transport", "J'arrive dans dix minutes", "J'arrive dans dix minutes, promis", "safe", "غادي نوصل بعد عشرة ديال الدقائق، كنوعدك.", "I will arrive in ten minutes, I promise.", "في الهاتف ملي صاحبك كيتسناك. هادي آمنة وتقدر تقولها مع أي واحد.", "On the phone when your friend waits for you. This is safe to say to anyone.", "J'arrive dans dix minutes, promis.", "A1"],
  ["street-transport", "Où sont les toilettes ?", "Les toilettes, c'est où ?", "safe", "فين كاين بيت الماء؟", "Where is the toilet?", "في المحطة ولا في السوق ملي كتحتاج تسول بسرعة. هادي آمنة وتقدر تقولها مع أي واحد.", "At the station or market when you need to ask quickly. This is safe to say to anyone.", "Les toilettes, c'est où, s'il vous plaît ?", "A1"],
  // shops-money
  ["shops-money", "Combien ça coûte ?", "C'est combien ?", "safe", "شحال الثمن ديال هاد الشي؟", "How much does this cost?", "في السوق ولا المحل قبل ما تشري. هادي آمنة وتقدر تقولها مع أي واحد.", "At the market or shop before buying. This is safe to say to anyone.", "C'est combien, les pommes ?", "A1"],
  ["shops-money", "C'est trop cher", "C'est trop cher, là", "street", "الثمن غالي بزاف عليا.", "The price is too high for me.", "مع الصحاب ولا مع البائع بلطف ملي الثمن عالي. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends or politely with the seller when the price is high. Say it only with friends and people close to you, not with a manager.", "C'est trop cher, là, je peux pas.", "A1"],
  ["shops-money", "Vous pouvez baisser le prix ?", "Vous pouvez faire un prix ?", "street", "واش تقدر تنقص ليا شوية من الثمن؟", "Can you lower the price a little for me?", "في السوق مع البائع، بابتسامة وبلا إلحاح. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "At the market with the seller, with a smile and without insisting. Say it only with friends and people close to you, not with a manager.", "Vous pouvez faire un prix ? Je prends deux kilos.", "A2"],
  ["shops-money", "Je regarde seulement", "Je regarde juste, merci", "safe", "غير كنتفرج دابا، شكرا.", "I am only looking now, thank you.", "ملي البائع كيسولك وانت ما زال ما قررتي. هادي آمنة وتقدر تقولها مع أي واحد.", "When the seller asks and you have not decided yet. This is safe to say to anyone.", "Je regarde juste, merci.", "A1"],
  ["shops-money", "Vous avez du pain ?", "Vous avez du pain, là ?", "safe", "واش عندكم الخبز هنا؟", "Do you have bread here?", "في المخبزة ولا المحل ملي كتقلب على الخبز. هادي آمنة وتقدر تقولها مع أي واحد.", "At the bakery or shop when looking for bread. This is safe to say to anyone.", "Vous avez du pain, là ?", "A1"],
  ["shops-money", "Le pain est frais ?", "Il est frais, le pain ?", "safe", "واش الخبز جديد ديال اليوم؟", "Is the bread fresh from today?", "في المخبزة قبل ما تختار الخبز. هادي آمنة وتقدر تقولها مع أي واحد.", "At the bakery before choosing bread. This is safe to say to anyone.", "Il est frais, le pain ?", "A1"],
  ["shops-money", "Un kilo, s'il vous plaît", "Un kilo, merci", "safe", "كيلو واحد، من فضلك.", "One kilo, please.", "في السوق ملي كتشري الخضرة ولا الفاكهة. هادي آمنة وتقدر تقولها مع أي واحد.", "At the market when buying vegetables or fruit. This is safe to say to anyone.", "Un kilo, merci, les tomates.", "A1"],
  ["shops-money", "Ça suffit, merci", "Ça suffit comme ça", "safe", "صافي، هاد القدر كافي.", "Enough, that amount is enough.", "ملي البائع كيزيد وانت بغيتي توقف. هادي آمنة وتقدر تقولها مع أي واحد.", "When the seller adds more and you want to stop. This is safe to say to anyone.", "Ça suffit comme ça, merci.", "A1"],
  ["shops-money", "Encore un peu", "Encore un petit peu", "safe", "زيد غير شوية صغيرة.", "Add just a little more.", "ملي القدر ناقص شوية على اللي بغيتي. هادي آمنة وتقدر تقولها مع أي واحد.", "When the amount is a little less than you want. This is safe to say to anyone.", "Encore un petit peu, merci.", "A1"],
  ["shops-money", "Je paie par carte", "Par carte, s'il vous plaît", "safe", "غادي نخلص بورقة الأداء ديال البنك.", "I will pay with the bank payment card.", "عند صندوق الأداء في المحل. هادي آمنة وتقدر تقولها مع أي واحد.", "At the payment till in the shop. This is safe to say to anyone.", "Par carte, s'il vous plaît.", "A1"],
  ["shops-money", "Je paie en espèces", "En espèces, voilà", "safe", "غادي نخلص بالفلوس في يدي.", "I will pay with cash in my hand.", "عند صندوق الأداء ملي ما بغيتيش تخلص بالورقة. هادي آمنة وتقدر تقولها مع أي واحد.", "At the till when you do not want to pay by card. This is safe to say to anyone.", "En espèces, voilà, merci.", "A1"],
  ["shops-money", "Je n'ai pas de monnaie", "J'ai pas de monnaie", "safe", "ما عنديش صرف صغير.", "I do not have small change.", "ملي كتخلص بورقة كبيرة والبائع كيسول على الصرف. هادي آمنة وتقدر تقولها مع أي واحد.", "When you pay with a big note and the seller asks for change. This is safe to say to anyone.", "J'ai pas de monnaie, désolé.", "A1"],
  ["shops-money", "Gardez la monnaie", "Gardez la monnaie, merci", "safe", "خلي الصرف عندك، شكرا على الخدمة.", "Keep the change, thank you for the service.", "ملي الصرف صغير وبغيتي تشكر اللي خدمك. هادي آمنة وتقدر تقولها مع أي واحد.", "When the change is small and you want to thank the person who served you. This is safe to say to anyone.", "Gardez la monnaie, merci.", "A1"],
  ["shops-money", "Le reçu, s'il vous plaît", "Le ticket, s'il vous plaît", "safe", "عطيني ورقة الأداء، من فضلك.", "Give me the payment receipt, please.", "من بعد ما كتخلص وكتبغي دليل على الأداء. هادي آمنة وتقدر تقولها مع أي واحد.", "After paying when you want proof of payment. This is safe to say to anyone.", "Le ticket, s'il vous plaît.", "A1"],
  ["shops-money", "C'est en promotion ?", "C'est en promo ?", "street", "واش الثمن ناقص في هاد الأيام؟", "Is the price reduced these days?", "في المحل ملي كتشوف ورقة التخفيض. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "In the shop when you see a reduction sign. Say it only with friends and people close to you, not with a manager.", "C'est en promo, les chaussures ?", "A2"],
  ["shops-money", "Un acheté, un offert", "Un acheté, un offert, c'est ça ?", "safe", "واحد كتخلصو والثاني بلا فلوس، واش بصح؟", "Buy one, one free, is that right?", "ملي كتقرا ورقة التخفيض وكتبغي تأكد. هادي آمنة وتقدر تقولها مع أي واحد.", "When you read a reduction sign and want to check. This is safe to say to anyone.", "Un acheté, un offert, c'est ça ?", "A2"],
  ["shops-money", "Je peux essayer ?", "Je peux essayer ça ?", "safe", "واش نقدر نجرب هاد اللباس؟", "Can I try this clothing?", "في محل اللباس قبل ما تشري. هادي آمنة وتقدر تقولها مع أي واحد.", "In a clothing shop before buying. This is safe to say to anyone.", "Je peux essayer ça ?", "A1"],
  ["shops-money", "Vous avez une taille plus grande ?", "Vous avez plus grand ?", "safe", "واش عندكم قياس أكبر من هادا؟", "Do you have a bigger size than this?", "ملي اللباس ضيق عليك شوية. هادي آمنة وتقدر تقولها مع أي واحد.", "When the clothing is a little tight on you. This is safe to say to anyone.", "Vous avez plus grand ?", "A1"],
  ["shops-money", "C'est trop petit", "C'est trop petit pour moi", "safe", "هاد القياس صغير عليا.", "This size is small for me.", "من بعد ما كتجرب اللباس وكتلقاه ضيق. هادي آمنة وتقدر تقولها مع أي واحد.", "After trying clothing and finding it tight. This is safe to say to anyone.", "C'est trop petit pour moi, désolé.", "A1"],
  ["shops-money", "Je le prends", "Je le prends, merci", "safe", "غادي ناخد هاد الشي ونخلصو.", "I will take this and pay for it.", "ملي كتقرر تشري من بعد ما شفتي الثمن. هادي آمنة وتقدر تقولها مع أي واحد.", "When you decide to buy after seeing the price. This is safe to say to anyone.", "Je le prends, merci.", "A1"],
  ["shops-money", "Je vais réfléchir", "Je vais réfléchir, merci", "safe", "غادي نفكر قبل ما نقرر، شكرا.", "I will think before deciding, thank you.", "ملي الثمن عالي وما بغيتيش تتسرع. هادي آمنة وتقدر تقولها مع أي واحد.", "When the price is high and you do not want to hurry. This is safe to say to anyone.", "Je vais réfléchir, merci.", "A1"],
  ["shops-money", "C'est ouvert jusqu'à quelle heure ?", "Vous fermez quand ?", "safe", "إمتى كتسدو المحل؟", "When do you close the shop?", "في آخر النهار ملي كتخاف يفوتك الوقت. هادي آمنة وتقدر تقولها مع أي واحد.", "At the end of the day when you fear missing the time. This is safe to say to anyone.", "Vous fermez quand, aujourd'hui ?", "A1"],
  ["shops-money", "Il y a une longue queue", "Y'a la queue", "safe", "كاين صف طويل ديال الناس كيتسناو.", "There is a long line of waiting people.", "عند صندوق الأداء ولا باب المحل في وقت الزحام. هادي آمنة وتقدر تقولها مع أي واحد.", "At the till or shop door at a busy time. This is safe to say to anyone.", "Y'a la queue, on attend.", "A2"],
  ["shops-money", "Qui est le dernier ?", "C'est à qui ?", "safe", "شكون الدور ديالو دابا؟", "Whose turn is it now?", "في الصف ملي ما عارفش شكون قبل منك. هادي آمنة وتقدر تقولها مع أي واحد.", "In the line when you do not know who is before you. This is safe to say to anyone.", "C'est à qui, là ?", "A1"],
  ["shops-money", "C'est mon tour", "C'est à moi, là", "safe", "دابا جا الدور ديالي.", "Now my turn has come.", "في الصف ملي كيوصل وقتك تخلص ولا تسول. هادي آمنة وتقدر تقولها مع أي واحد.", "In the line when your time to pay or ask comes. This is safe to say to anyone.", "C'est à moi, là, merci.", "A1"],
  ["shops-money", "Je n'ai pas assez d'argent", "Je suis fauché", "street", "ما عنديش فلوس كافية، جيبي خاوي.", "I do not have enough money, my pocket is empty.", "مع الصحاب ملي كتضحك على قلة الفلوس، ماشي مع البائع. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends joking about little money, not with the seller. Say it only with friends and people close to you, not with a manager.", "Je suis fauché ce mois-ci.", "B1"],
  ["shops-money", "C'est gratuit", "C'est offert", "safe", "هاد الشي بلا فلوس، هدية من المحل.", "This is free, a gift from the shop.", "ملي البائع كيعطيك شي حاجة صغيرة بلا أداء. هادي آمنة وتقدر تقولها مع أي واحد.", "When the seller gives you something small without payment. This is safe to say to anyone.", "C'est offert, profitez bien !", "A2"],
  ["shops-money", "Je dois économiser", "Je serre la ceinture", "understand", "خاصني نقص من المصروف ونحافظ على الفلوس.", "I must spend less and keep my money.", "صورة من كلام الكبار على قلة الفلوس، فهمها قبل ما تقولها. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "An image from older speech about little money; understand it before saying it. Only understand it if you hear it; do not say it to a manager or a stranger.", "Ce mois-ci, je serre la ceinture.", "B1"],
  ["shops-money", "Le loyer est cher", "Le loyer coûte trop cher", "safe", "ثمن الكرا غالي بزاف كل شهر.", "The rent costs too much every month.", "مع الصحاب ملي كتهضرو على السكن في المدينة. هادي آمنة وتقدر تقولها مع أي واحد.", "With friends when you talk about housing in the city. This is safe to say to anyone.", "Le loyer coûte trop cher, ici.", "A2"],
  ["shops-money", "J'ai payé", "C'est payé", "safe", "صافي خلصت، ما بقى حتى دين.", "I have paid, no debt remains.", "عند الصندوق من بعد الأداء ولا مع صاحبك. هادي آمنة وتقدر تقولها مع أي واحد.", "At the till after paying or with your friend. This is safe to say to anyone.", "C'est payé, on y va.", "A1"],
  ["shops-money", "Je peux être remboursé ?", "On peut me rembourser ?", "safe", "واش تقدر ترجع ليا فلوسي؟", "Can you give me my money back?", "ملي السلعة خاسرة وعندك ورقة الأداء. هادي آمنة وتقدر تقولها مع أي واحد.", "When the goods are faulty and you have the receipt. This is safe to say to anyone.", "On peut me rembourser ? J'ai le ticket.", "A2"],
  ["shops-money", "Je cherche un cadeau", "Je cherche un cadeau pour ma mère", "safe", "كنقلب على هدية لأمي.", "I am looking for a gift for my mother.", "في المحل ملي كتطلب مساعدة البائع. هادي آمنة وتقدر تقولها مع أي واحد.", "In the shop when you ask the seller for help. This is safe to say to anyone.", "Je cherche un cadeau pour ma mère.", "A1"],
  // work
  ["work", "Je commence à quelle heure ?", "Je commence à quelle heure, moi ?", "safe", "في أي ساعة غادي نبدا الخدمة أنا؟", "At what time do I start work?", "في أول نهار ملي كتسول المسؤول على الوقت. هادي آمنة وتقدر تقولها مع أي واحد.", "On the first day when you ask the manager about the time. This is safe to say to anyone.", "Je commence à quelle heure, moi, demain ?", "A1"],
  ["work", "C'est ma première journée", "C'est mon premier jour", "safe", "هادا أول نهار ديالي في هاد الخدمة.", "This is my first day in this job.", "ملي كتعرف براسك عند الزملاء الجداد. هادي آمنة وتقدر تقولها مع أي واحد.", "When you introduce yourself to new colleagues. This is safe to say to anyone.", "C'est mon premier jour, enchanté.", "A1"],
  ["work", "Montrez-moi, s'il vous plaît", "Vous pouvez me montrer ?", "safe", "واش تقدر توريني كيفاش كتدار هاد الخدمة؟", "Can you show me how this work is done?", "ملي الآلة ولا الطريقة جديدة عليك. هادي آمنة وتقدر تقولها مع أي واحد.", "When the machine or method is new to you. This is safe to say to anyone.", "Vous pouvez me montrer une fois ?", "A1"],
  ["work", "Je n'ai pas compris", "Pardon, j'ai pas compris", "safe", "سمح ليا، ما فهمتش شنو قلتي.", "Sorry, I did not understand what you said.", "ملي التعليمات سريعة وكتبغي تعاود تسمعها. هادي آمنة وتقدر تقولها مع أي واحد.", "When instructions are fast and you want to hear them again. This is safe to say to anyone.", "Pardon, j'ai pas compris, encore une fois ?", "A1"],
  ["work", "Je vais apprendre vite", "Je vais vite apprendre", "safe", "غادي نتعلم بسرعة من بعد ما توريني.", "I will learn quickly after you show me.", "في مقابلة الخدمة ولا أول نهار، بثقة وهدوء. هادي آمنة وتقدر تقولها مع أي واحد.", "In a job interview or first day, with calm confidence. This is safe to say to anyone.", "Je vais vite apprendre, promis.", "A1"],
  ["work", "Où sont les assiettes ?", "Les assiettes, c'est où ?", "safe", "فين كاينين الصحون؟", "Where are the plates?", "في المطبخ ملي الخدمة بدات والوقت ضيق. هادي آمنة وتقدر تقولها مع أي واحد.", "In the kitchen when service has started and time is tight. This is safe to say to anyone.", "Les assiettes, c'est où, vite ?", "A1"],
  ["work", "La plonge est pleine", "La plonge déborde", "street", "مكان غسيل الصحون عامرة بزاف.", "The dishwashing area is overflowing.", "مع الزملاء في المطبخ ملي الصحون كيتجمعو. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With colleagues in the kitchen when plates pile up. Say it only with friends and people close to you, not with a manager.", "La plonge déborde, aide-moi !", "A2"],
  ["work", "Je m'occupe de la vaisselle", "Je fais la vaisselle", "safe", "أنا غادي نغسل الصحون والكيسان.", "I will wash the plates and glasses.", "ملي كتقسمو الخدمة بين الزملاء. هادي آمنة وتقدر تقولها مع أي واحد.", "When you share the work between colleagues. This is safe to say to anyone.", "Je fais la vaisselle, toi tu ranges.", "A1"],
  ["work", "C'est chaud !", "Attention, c'est chaud !", "safe", "رد بالك، هاد الشي سخون وكيحرق.", "Watch out, this is hot and burns.", "في المطبخ ملي كتهز صحن سخون. هادي آمنة وتقدر تقولها مع أي واحد.", "In the kitchen when you carry a hot plate. This is safe to say to anyone.", "Attention, c'est chaud !", "A1"],
  ["work", "Derrière vous", "Derrière, attention !", "street", "أنا وراك، رد بالك ما تدورش بسرعة.", "I am behind you, do not turn quickly.", "نداء معروف في المطبخ بين الزملاء باش ما يوقعش حادث. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "A well-known kitchen call between colleagues to avoid an accident. Say it only with friends and people close to you, not with a manager.", "Derrière, attention !", "A2"],
  ["work", "Je passe avec un plat chaud", "Chaud devant !", "understand", "أنا جاي بصحن سخون، خليو الطريق.", "I am coming with a hot plate, clear the way.", "نداء ديال المطبخ، فهمو وسمعو، وقولو غير إلا علموك الزملاء. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "A kitchen call: understand and hear it, say it only if colleagues taught you. Only understand it if you hear it; do not say it to a manager or a stranger.", "Chaud devant, pardon !", "B1"],
  ["work", "Il manque des verres", "Y'a plus de verres", "safe", "سالاو الكيسان وما بقى حتى واحد نقي.", "The glasses are finished, none clean remains.", "في المطعم ملي الزبناء كيتسناو. هادي آمنة وتقدر تقولها مع أي واحد.", "In the restaurant when customers wait. This is safe to say to anyone.", "Y'a plus de verres, vite !", "A1"],
  ["work", "Je vais chercher ça", "Je vais chercher ça, deux minutes", "safe", "غادي نمشي نجيب هاد الشي ونرجع بسرعة.", "I will go get that and come back quickly.", "ملي الزميل كيطلب منك تجيب شي حاجة من المخزن. هادي آمنة وتقدر تقولها مع أي واحد.", "When a colleague asks you to bring something from storage. This is safe to say to anyone.", "Je vais chercher ça, deux minutes.", "A1"],
  ["work", "La chambre est prête", "La chambre est prête, là", "safe", "الغرفة واجدة ونقية للزبون الجاي.", "The room is ready and clean for the next guest.", "في الفندق من بعد ما كتسالي التنظيف. هادي آمنة وتقدر تقولها مع أي واحد.", "In the hotel after finishing cleaning. This is safe to say to anyone.", "La chambre est prête, là.", "A1"],
  ["work", "Il faut changer les draps", "Faut changer les draps", "safe", "خاصنا نبدلو أغطية السرير بأخرى نقية.", "We must change the bed sheets for clean ones.", "في الفندق بين الزملاء في الصباح. هادي آمنة وتقدر تقولها مع أي واحد.", "In the hotel between colleagues in the morning. This is safe to say to anyone.", "Faut changer les draps de la chambre cinq.", "A1"],
  ["work", "Le client attend", "Le client attend en bas", "safe", "الزبون كيتسنى لتحت عند الباب.", "The guest is waiting downstairs at the door.", "في الفندق ولا المطعم ملي خاصك تنزل بسرعة. هادي آمنة وتقدر تقولها مع أي واحد.", "In the hotel or restaurant when you must go down quickly. This is safe to say to anyone.", "Le client attend en bas, vite.", "A1"],
  ["work", "Je livre la commande", "Je livre ça maintenant", "safe", "غادي نوصل الطلبية دابا لصاحبها.", "I will deliver the order now to its owner.", "ملي كتخرج من المحل بالطلبية في يدك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you leave the shop with the order in hand. This is safe to say to anyone.", "Je livre ça maintenant, à plus.", "A1"],
  ["work", "L'adresse est fausse", "L'adresse est pas bonne", "safe", "العنوان مكتوب غلط وما لقيتش المكان.", "The address is written wrong and I cannot find the place.", "في التوصيل ملي كتعيط للمسؤول ولا الزبون. هادي آمنة وتقدر تقولها مع أي واحد.", "In delivery when you call the manager or customer. This is safe to say to anyone.", "L'adresse est pas bonne, je fais quoi ?", "A2"],
  ["work", "Le client ne répond pas", "Le client répond pas", "safe", "الزبون ما كيجاوبش في الهاتف ولا عند الباب.", "The customer does not answer the phone or door.", "في التوصيل ملي كتتسنى قدام الباب. هادي آمنة وتقدر تقولها مع أي واحد.", "In delivery when you wait at the door. This is safe to say to anyone.", "Le client répond pas, j'attends ?", "A1"],
  ["work", "Je suis devant la porte", "Je suis devant, là", "safe", "أنا واقف قدام الباب دابا.", "I am standing at the door now.", "في الهاتف مع الزبون ملي كتوصل. هادي آمنة وتقدر تقولها مع أي واحد.", "On the phone with the customer when you arrive. This is safe to say to anyone.", "Je suis devant, là, vous descendez ?", "A1"],
  ["work", "Le colis est lourd", "C'est lourd, ce colis", "safe", "هاد الصندوق ثقيل بزاف على يدي.", "This box is very heavy for my hands.", "في المخزن ملي كتهز صندوق كبير. هادي آمنة وتقدر تقولها مع أي واحد.", "In the warehouse when you lift a big box. This is safe to say to anyone.", "C'est lourd, ce colis, aide-moi.", "A1"],
  ["work", "Aidez-moi, s'il vous plaît", "Donne-moi un coup de main", "street", "عاوني بيدك شوية في هاد الخدمة.", "Help me a little with this work.", "مع زميل قريب منك ملي الحمل ثقيل. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With a colleague near you when the load is heavy. Say it only with friends and people close to you, not with a manager.", "Donne-moi un coup de main, s'il te plaît.", "A2"],
  ["work", "Je fais une pause", "Je prends ma pause", "safe", "غادي نرتاح شوية من بعد ما ساليت هاد الجزء.", "I will rest a little after finishing this part.", "ملي كيجي وقت الراحة في الخدمة. هادي آمنة وتقدر تقولها مع أي واحد.", "When break time comes at work. This is safe to say to anyone.", "Je prends ma pause, à tout à l'heure.", "A1"],
  ["work", "Je reviens dans cinq minutes", "Je reviens, deux minutes", "safe", "غادي نرجع بعد شوية قصيرة.", "I will come back after a short while.", "ملي كتخرج تجيب شي حاجة وكتطمن الزملاء. هادي آمنة وتقدر تقولها مع أي واحد.", "When you go get something and reassure colleagues. This is safe to say to anyone.", "Je reviens, deux minutes.", "A1"],
  ["work", "C'est fini", "C'est fini, on range", "safe", "سالينا الخدمة، دابا نجمعو كلشي.", "We finished the work, now we tidy everything.", "في آخر النهار في المطبخ ولا المخزن. هادي آمنة وتقدر تقولها مع أي واحد.", "At the end of the day in the kitchen or warehouse. This is safe to say to anyone.", "C'est fini, on range tout.", "A1"],
  ["work", "On range ensemble", "On range tout, allez", "street", "يالله نجمعو كلشي بجوج بسرعة.", "Come on, let us tidy everything together quickly.", "مع الزملاء في آخر الخدمة باش تخرجو بكري. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With colleagues at the end of work to leave early. Say it only with friends and people close to you, not with a manager.", "On range tout, allez, on finit.", "A2"],
  ["work", "Je suis en retard, désolé", "Désolé, je suis en retard", "safe", "سمح ليا، وصلت معطل على الوقت.", "Sorry, I arrived late.", "ملي كتوصل للخدمة من بعد الوقت المتفق عليه. هادي آمنة وتقدر تقولها مع أي واحد.", "When you arrive at work after the agreed time. This is safe to say to anyone.", "Désolé, je suis en retard, le train.", "A1"],
  ["work", "Le responsable arrive", "Le patron arrive", "street", "المسؤول جاي، رد بالك لخدمتك.", "The manager is coming, watch your work.", "بين الزملاء ملي كيدخل المسؤول للمكان. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "Between colleagues when the manager enters the place. Say it only with friends and people close to you, not with a manager.", "Le patron arrive, on travaille.", "A2"],
  ["work", "Je finis à quelle heure ?", "Je finis à quelle heure aujourd'hui ?", "safe", "في أي ساعة غادي نسالي الخدمة اليوم؟", "At what time do I finish work today?", "ملي كتسول المسؤول على آخر النهار. هادي آمنة وتقدر تقولها مع أي واحد.", "When you ask the manager about the end of the day. This is safe to say to anyone.", "Je finis à quelle heure aujourd'hui ?", "A1"],
  ["work", "Demain, je travaille", "Demain, je bosse", "street", "غدا عندي الخدمة.", "Tomorrow I have work.", "مع الصحاب ملي كتعتذر على الخروج. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you excuse yourself from going out. Say it only with friends and people close to you, not with a manager.", "Demain, je bosse tôt, je dors.", "A2"],
  ["work", "Je cherche du travail", "Je cherche du boulot", "street", "كنقلب على خدمة نعيش بيها.", "I am looking for a job to live from.", "مع الصحاب، وفي مقابلة الخدمة قول الصيغة الآمنة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends; in a job interview use the safe form. Say it only with friends and people close to you, not with a manager.", "Je cherche du boulot dans un hôtel.", "A2"],
  ["work", "J'ai de l'expérience", "J'ai déjà fait ce travail", "safe", "سبق ليا خدمت هاد الخدمة وكنعرفها.", "I have done this work before and know it.", "في مقابلة الخدمة ملي كيسولوك على تجربتك. هادي آمنة وتقدر تقولها مع أي واحد.", "In a job interview when asked about your experience. This is safe to say to anyone.", "J'ai déjà fait ce travail au Maroc.", "A2"],
  // phone-messages
  ["phone-messages", "D'accord, merci", "ok, merci", "street", "صافي متافق، شكرا، في رسالة قصيرة.", "Okay agreed, thank you, in a short message.", "في الرسائل مع الصحاب، وماشي في رسالة رسمية. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "In messages with friends, not in a formal letter. Say it only with friends and people close to you, not with a manager.", "ok, merci, à demain", "A1"],
  ["phone-messages", "Merci beaucoup", "mrc", "understand", "شكرا بزاف، مختصرة في الكتابة.", "Thank you very much, shortened in writing.", "غادي تقراها في الرسائل، وفهمها بلا ما تكتبها للمسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "You will read it in messages; understand it without writing it to a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "mrc pour ton aide", "A2"],
  ["phone-messages", "S'il te plaît", "stp", "understand", "من فضلك، مختصرة في الكتابة.", "Please, shortened in writing.", "في رسائل الصحاب غير. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In friends' messages only. Only understand it if you hear it; do not say it to a manager or a stranger.", "envoie l'adresse stp", "A2"],
  ["phone-messages", "Je ne sais pas", "jsp", "understand", "ما عارفش، مختصرة في الكتابة.", "I do not know, shortened in writing.", "في رسائل الصحاب ملي الجواب ما عندكش. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In friends' messages when you have no answer. Only understand it if you hear it; do not say it to a manager or a stranger.", "jsp, demande à Nadia", "A2"],
  ["phone-messages", "Ne t'inquiète pas", "tkt", "understand", "ما تخافش، مختصرة في الكتابة.", "Do not worry, shortened in writing.", "في رسائل الصحاب باش تطمنهم بسرعة. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In friends' messages to reassure them quickly. Only understand it if you hear it; do not say it to a manager or a stranger.", "tkt, j'arrive", "A2"],
  ["phone-messages", "Mort de rire", "mdr", "understand", "كنضحك بزاف حتى قربت نموت من الضحك.", "I am laughing very hard.", "من بعد نكتة ولا صورة مضحكة في الرسائل. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "After a joke or funny picture in messages. Only understand it if you hear it; do not say it to a manager or a stranger.", "mdr, c'est trop drôle", "A2"],
  ["phone-messages", "Rendez-vous", "rdv", "understand", "لقاء متفق عليه في وقت معين.", "A meeting agreed at a set time.", "غادي تقراها في الرسائل والورق، وفهمها قبل ما تكتبها. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "You will read it in messages and papers; understand it before writing it. Only understand it if you hear it; do not say it to a manager or a stranger.", "rdv demain à dix heures", "A2"],
  ["phone-messages", "À plus tard", "à+", "understand", "حتى من بعد، مختصرة في الكتابة.", "See you later, shortened in writing.", "في آخر رسالة مع صاحبك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "At the end of a message with your friend. Only understand it if you hear it; do not say it to a manager or a stranger.", "je pars, à+", "A2"],
  ["phone-messages", "Tu es où ?", "t où ?", "understand", "فين أنت دابا، مختصرة في الكتابة.", "Where are you now, shortened in writing.", "في رسالة سريعة ملي كتقلب على صاحبك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In a quick message when looking for your friend. Only understand it if you hear it; do not say it to a manager or a stranger.", "t où ? je suis devant", "A2"],
  ["phone-messages", "Je suis en retard, désolé", "je suis en retard, dsl", "understand", "أنا معطل وسمح ليا، مختصرة في الكتابة.", "I am late and sorry, shortened in writing.", "في رسالة لصاحبك، وماشي للمسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In a message to your friend, not to a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "je suis en retard, dsl, le train", "A2"],
  ["phone-messages", "Désolé", "dsl", "understand", "سمح ليا، مختصرة في الكتابة.", "Sorry, shortened in writing.", "في رسائل الصحاب على غلط صغير. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In friends' messages about a small mistake. Only understand it if you hear it; do not say it to a manager or a stranger.", "dsl, je réponds tard", "A2"],
  ["phone-messages", "À demain", "a2m", "understand", "حتى غدا، مكتوبة بحروف ورقم على طريقة الشباب.", "See you tomorrow, written with letters and a number in youth style.", "غادي تقراها عند الشباب، وفهمها بلا ما تكتبها في خدمة رسمية. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "You will read it from young people; understand it without writing it in formal work. Only understand it if you hear it; do not say it to a manager or a stranger.", "bonne nuit, a2m", "B1"],
  ["phone-messages", "C'est bon pour moi", "c bon pour moi", "understand", "صافي، هاد الشي مناسب ليا.", "Okay, that works for me.", "في رسالة ملي كتوافق على وقت ولا مكان. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In a message when you agree on a time or place. Only understand it if you hear it; do not say it to a manager or a stranger.", "c bon pour moi, demain midi", "A2"],
  ["phone-messages", "J'ai compris", "ok, compris", "street", "صافي فهمت شنو خاصني ندير.", "Okay, I understood what I must do.", "في رسالة قصيرة لزميل ولا صاحب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "In a short message to a colleague or friend. Say it only with friends and people close to you, not with a manager.", "ok, compris, je viens", "A1"],
  ["phone-messages", "Envoie-moi l'adresse", "envoie-moi l'adresse", "safe", "صيفط ليا العنوان في رسالة.", "Send me the address in a message.", "ملي ما عارفش الطريق وكتحتاج العنوان مكتوب. هادي آمنة وتقدر تقولها مع أي واحد.", "When you do not know the way and need the address written. This is safe to say to anyone.", "envoie-moi l'adresse, s'il te plaît", "A1"],
  ["phone-messages", "Je n'ai plus de batterie", "j'ai plus de batterie", "safe", "سالا شحن الهاتف ديالي وقريب يطفى.", "My phone charge is finished and it will soon turn off.", "ملي كتحذر صاحبك بلي المكالمة تقدر تقطع. هادي آمنة وتقدر تقولها مع أي واحد.", "When you warn your friend the call may cut. This is safe to say to anyone.", "j'ai plus de batterie, je te rappelle", "A2"],
  ["phone-messages", "Mon téléphone est déchargé", "mon tel est mort", "street", "الهاتف ديالي طفى حيت سالا الشحن.", "My phone turned off because the charge ended.", "مع الصحاب ملي ما جاوبتيش على رسائلهم. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you did not answer their messages. Say it only with friends and people close to you, not with a manager.", "désolé, mon tel est mort", "A2"],
  ["phone-messages", "Je te rappelle après", "je te rappelle tout à l'heure", "safe", "غادي نعيط ليك من بعد شوية.", "I will call you back in a little while.", "ملي أنت مشغول في الخدمة وما قادرش تهضر دابا. هادي آمنة وتقدر تقولها مع أي واحد.", "When you are busy at work and cannot talk now. This is safe to say to anyone.", "je te rappelle tout à l'heure", "A1"],
  ["phone-messages", "Tout de suite", "tt de suite", "understand", "دابا في الحين، مختصرة في الكتابة.", "Right now, shortened in writing.", "في رسائل الصحاب ملي الأمر مستعجل. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In friends' messages when it is urgent. Only understand it if you hear it; do not say it to a manager or a stranger.", "j'arrive tt de suite", "B1"],
  ["phone-messages", "Merci beaucoup, beaucoup", "merci bcp", "understand", "شكرا بزاف بزاف، مختصرة في الكتابة.", "Thank you very, very much, shortened in writing.", "في آخر رسالة مع صاحب عاونك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "At the end of a message with a friend who helped you. Only understand it if you hear it; do not say it to a manager or a stranger.", "merci bcp pour hier", "A2"],
  ["phone-messages", "Pourquoi ?", "pk ?", "understand", "علاش، مختصرة في الكتابة.", "Why, shortened in writing.", "في رسالة سريعة بين الصحاب. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In a quick message between friends. Only understand it if you hear it; do not say it to a manager or a stranger.", "pk ? tu viens pas ?", "A2"],
  ["phone-messages", "Je suis chez moi", "chui chez moi", "street", "أنا في الدار دابا.", "I am at home now.", "في رسالة لصاحبك ملي كيسول عليك فين أنت. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "In a message to your friend when he asks where you are. Say it only with friends and people close to you, not with a manager.", "chui chez moi, je me repose", "A2"],
  ["phone-messages", "On se voit quand ?", "on se capte quand ?", "street", "إمتى غادي نتلاقاو ونهضرو؟", "When will we meet and talk?", "في رسالة مع صاحب ما شفتيهش من زمان. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "In a message with a friend you have not seen for a long time. Say it only with friends and people close to you, not with a manager.", "on se capte quand ?", "A2"],
  ["phone-messages", "Envoie-moi un message", "envoie-moi un message quand tu arrives", "safe", "صيفط ليا رسالة ملي توصل.", "Send me a message when you arrive.", "ملي صاحبك مسافر في الليل وكتبغي تطمن عليه. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend travels at night and you want to be reassured. This is safe to say to anyone.", "envoie-moi un message quand tu arrives", "A1"],
  ["phone-messages", "Je te réponds après", "je te réponds après le travail", "safe", "غادي نجاوبك من بعد ما نسالي الخدمة.", "I will answer you after finishing work.", "ملي الرسالة وصلاتك وانت خدام. هادي آمنة وتقدر تقولها مع أي واحد.", "When a message reaches you while you work. This is safe to say to anyone.", "je te réponds après le travail", "A1"],
  ["phone-messages", "Tu as reçu mon message ?", "t'as reçu mon message ?", "safe", "واش وصلاتك الرسالة ديالي؟", "Did you receive my message?", "ملي ما جاك حتى جواب وكتبغي تأكد. هادي آمنة وتقدر تقولها مع أي واحد.", "When no answer came and you want to check. This is safe to say to anyone.", "t'as reçu mon message ?", "A1"],
  ["phone-messages", "La connexion est mauvaise", "ça coupe", "safe", "الصوت كيقطع وما كنسمعكش مزيان.", "The sound cuts and I cannot hear you well.", "في مكالمة ملي الشبكة ضعيفة. هادي آمنة وتقدر تقولها مع أي واحد.", "On a call when the network is weak. This is safe to say to anyone.", "ça coupe, je t'entends pas", "A2"],
  ["phone-messages", "Je ne t'entends pas", "je t'entends pas", "safe", "ما كنسمعش صوتك مزيان.", "I cannot hear your voice well.", "في مكالمة في مكان فيها الضجيج. هادي آمنة وتقدر تقولها مع أي واحد.", "On a call in a noisy place. This is safe to say to anyone.", "je t'entends pas, parle plus fort", "A1"],
  ["phone-messages", "Tu peux répéter ?", "tu peux répéter, s'il te plaît ?", "safe", "واش تقدر تعاود شنو قلتي؟", "Can you repeat what you said?", "ملي فاتاتك كلمة مهمة في المكالمة. هادي آمنة وتقدر تقولها مع أي واحد.", "When you missed an important word on the call. This is safe to say to anyone.", "tu peux répéter, s'il te plaît ?", "A1"],
  ["phone-messages", "Écris-le, s'il te plaît", "écris-le moi, stp", "understand", "كتب ليا هاد الشي، من فضلك، في رسالة مختصرة.", "Write that for me, please, in a shortened message.", "ملي العنوان صعيب يتسمع وكتبغيه مكتوب. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "When the address is hard to hear and you want it written. Only understand it if you hear it; do not say it to a manager or a stranger.", "écris-le moi, stp", "A2"],
  ["phone-messages", "Bonjour", "bjr", "understand", "صباح الخير، مختصرة في الكتابة.", "Good morning, shortened in writing.", "في رسائل الصحاب في الصباح، وماشي في رسالة رسمية. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "In friends' morning messages, not in a formal letter. Only understand it if you hear it; do not say it to a manager or a stranger.", "bjr, ça va ?", "A2"],
  ["phone-messages", "Au revoir", "ciao", "street", "إلى اللقاء، بصيغة خفيفة جاية من لغة أخرى.", "Goodbye, in a light form from another language.", "مع الصحاب في آخر اللقاء، وماشي مع المسؤول. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends at the end of a meeting, not with a manager. Say it only with friends and people close to you, not with a manager.", "ciao, à demain !", "A2"],
  // slang-verlan
  ["slang-verlan", "C'est louche", "C'est chelou", "understand", "هاد الشي غريب وفيه شك، والكلمة مقلوبة.", "That is strange and suspicious, and the word is reversed.", "كلمة شبابية مقلوبة، فهمها وما تقولهاش على خدمة واحد قدام المسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "A reversed youth word: understand it, do not say it about someone's work in front of a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est chelou, il répond pas.", "B1"],
  ["slang-verlan", "C'est fou", "Ouf !", "street", "هاد الشي قوي وما كيتصدقش.", "That is strong and unbelievable.", "مع الصحاب ملي كتتعجب من خبر كبير. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when big news amazes you. Say it only with friends and people close to you, not with a manager.", "Ouf ! Quelle histoire !", "A2"],
  ["slang-verlan", "Une femme", "Une meuf", "understand", "امرأة، والكلمة مقلوبة عند الشباب.", "A woman, and the word is reversed among young people.", "فهمها غير، حيت تقدر تبان قليلة الاحترام إلا قلتيها على وحدة ما كتعرفهاش. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it, because it can seem disrespectful about a woman you do not know. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est une meuf de mon quartier.", "B1"],
  ["slang-verlan", "Un homme", "Un mec", "street", "رجل ولا شاب، بصيغة شبابية.", "A man or young man, in youth style.", "مع الصحاب على واحد معروف عندكم، وماشي في الكتابة الرسمية. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about someone you know, not in formal writing. Say it only with friends and people close to you, not with a manager.", "C'est un mec sympa, Karim.", "A2"],
  ["slang-verlan", "Un policier", "Un flic", "understand", "رجل الشرطة، بصيغة شبابية قاصحة شوية.", "A police officer, in a rather harsh youth form.", "فهمها غير، وما تقولهاش قدام الشرطة ولا المسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it; do not say it in front of police or a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "Y'a un flic là-bas.", "B1"],
  ["slang-verlan", "Un travail", "Un boulot", "street", "خدمة، بصيغة شبابية معروفة.", "A job, in a well-known youth form.", "مع الصحاب على الخدمة، وفي مقابلة الخدمة قول الصيغة الآمنة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about work; in a job interview use the safe form. Say it only with friends and people close to you, not with a manager.", "Je cherche un boulot pour l'été.", "A2"],
  ["slang-verlan", "Je travaille demain", "Je bosse demain", "street", "غدا غادي نخدم.", "Tomorrow I will work.", "مع الصحاب ملي كتشرح علاش خاصك تنعس بكري. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you explain why you must sleep early. Say it only with friends and people close to you, not with a manager.", "Je bosse demain, bonne nuit.", "A2"],
  ["slang-verlan", "De l'argent", "Du fric", "understand", "فلوس، بصيغة شبابية قاصحة شوية.", "Money, in a rather harsh youth form.", "فهمها غير، وما تقولهاش في البنك ولا مع المسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it; do not say it at the bank or with a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "J'ai pas de fric ce mois-ci.", "B1"],
  ["slang-verlan", "De l'argent", "De la thune", "understand", "فلوس، بصيغة قديمة عند الشباب.", "Money, in an older youth form.", "فهمها غير إلا سمعتيها في أغنية ولا عند الكبار. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it if you hear it in a song or from older people. Only understand it if you hear it; do not say it to a manager or a stranger.", "Il a de la thune, lui.", "B1"],
  ["slang-verlan", "Une voiture", "Une bagnole", "understand", "سيارة، بصيغة شبابية.", "A car, in youth style.", "فهمها، وقول الصيغة الآمنة مع الناس اللي ما كتعرفهمش. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it, and use the safe form with people you do not know. Only understand it if you hear it; do not say it to a manager or a stranger.", "Sa bagnole est rouge.", "B1"],
  ["slang-verlan", "Une maison", "Une baraque", "understand", "دار، بصيغة شبابية تقدر تبان ناقصة الاحترام.", "A house, in a youth form that can seem lacking respect.", "فهمها غير، وما تقولهاش على دار واحد قدامو. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it; do not say it about someone's home in front of them. Only understand it if you hear it; do not say it to a manager or a stranger.", "Il habite dans une grande baraque.", "B1"],
  ["slang-verlan", "La nourriture", "La bouffe", "street", "الماكلة، بصيغة شبابية.", "Food, in youth style.", "مع الصحاب ملي كتهضرو على العشاء، وماشي في مطعم راقي. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about dinner, not in a fine restaurant. Say it only with friends and people close to you, not with a manager.", "La bouffe est prête, viens !", "A2"],
  ["slang-verlan", "Je pars", "Je me casse", "street", "أنا غادي نمشي ونخلي هاد المكان.", "I am leaving this place.", "مع الصحاب ملي سالا الوقت وبغيتي تمشي. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when time is over and you want to go. Say it only with friends and people close to you, not with a manager.", "Je me casse, à demain.", "A2"],
  ["slang-verlan", "J'aime beaucoup ça", "Je kiffe ça", "street", "كنبغي هاد الشي بزاف وكيعجبني.", "I love that and it pleases me.", "مع الصحاب على أغنية ولا ماكلة ولا مدينة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about a song, food or a city. Say it only with friends and people close to you, not with a manager.", "Je kiffe ça, cette musique !", "A2"],
  ["slang-verlan", "C'est vraiment bien", "C'est grave bien", "street", "هاد الشي مزيان بزاف بالصح.", "That is really very good.", "هنا كلمة الثقل كتعني بزاف عند الشباب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "Here the heaviness word means very among young people. Say it only with friends and people close to you, not with a manager.", "C'est grave bien, ton idée !", "B1"],
  ["slang-verlan", "C'est très bon", "C'est trop bon", "safe", "هاد الشي لذيذ بزاف.", "That is very tasty.", "على الماكلة ملي كتعجبك بزاف. هادي آمنة وتقدر تقولها مع أي واحد.", "About food when you like it a lot. This is safe to say to anyone.", "C'est trop bon, ce couscous !", "A1"],
  ["slang-verlan", "C'est super", "C'est génial", "safe", "هاد الشي رائع وكيفرح.", "That is great and joyful.", "ملي كتسمع خبر مزيان ولا كتشوف عمل زوين. هادي آمنة وتقدر تقولها مع أي واحد.", "When you hear good news or see beautiful work. This is safe to say to anyone.", "C'est génial, tu as réussi !", "A1"],
  ["slang-verlan", "C'est dégoûtant", "C'est dégueu", "understand", "هاد الشي كيقرف وما يتشافش.", "That is disgusting and hard to look at.", "كلمة قاصحة، فهمها وما تقولهاش على ماكلة واحد قدامو. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "A harsh word: understand it, do not say it about someone's food in front of them. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est dégueu, ce truc.", "B1"],
  ["slang-verlan", "C'est pénible", "C'est relou", "understand", "هاد الشي ثقيل وكيقلق، والكلمة مقلوبة.", "That is heavy and annoying, and the word is reversed.", "كلمة شبابية مقلوبة، فهمها وما تقولهاش للمسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "A reversed youth word: understand it, do not say it to a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est relou, ce bruit.", "B1"],
  ["slang-verlan", "Je suis énervé", "Je suis vénère", "understand", "أنا معصب، والكلمة مقلوبة.", "I am angry, and the word is reversed.", "فهمها عند الشباب، وقول الصيغة الآمنة إلا بغيتي تشرح حالك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it from young people, and use the safe form to explain your state. Only understand it if you hear it; do not say it to a manager or a stranger.", "Je suis vénère, laisse-moi.", "B1"],
  ["slang-verlan", "C'est bizarre", "C'est zarbi", "understand", "هاد الشي غريب، والكلمة مقلوبة.", "That is strange, and the word is reversed.", "فهمها غير إلا سمعتيها عند الشباب. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it if you hear it from young people. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est zarbi, cette histoire.", "B1"],
  ["slang-verlan", "Un policier", "Un keuf", "understand", "رجل الشرطة، والكلمة مقلوبة وقاصحة.", "A police officer, reversed and harsh.", "فهمها غير، وما تقولهاش قدام الشرطة أبدا. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it; never say it in front of police. Only understand it if you hear it; do not say it to a manager or a stranger.", "Attention, un keuf arrive.", "B1"],
  ["slang-verlan", "Une fête", "Une teuf", "street", "حفلة، والكلمة مقلوبة عند الشباب.", "A party, reversed among young people.", "مع الصحاب على سهرة فرح، وماشي في رسالة رسمية. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about a joyful evening, not in a formal letter. Say it only with friends and people close to you, not with a manager.", "Y'a une teuf samedi soir.", "B1"],
  ["slang-verlan", "Mes parents", "Mes darons", "understand", "الوالدين ديالي، بصيغة شبابية.", "My parents, in youth style.", "فهمها غير، حيت الاحترام للوالدين خاصو يبقى في كلامك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it, because respect for parents must stay in your speech. Only understand it if you hear it; do not say it to a manager or a stranger.", "Mes darons habitent loin.", "B1"],
  ["slang-verlan", "Mon frère", "Mon reuf", "understand", "خويا، والكلمة مقلوبة عند الشباب.", "My brother, reversed among young people.", "فهمها غير إلا سمعتيها بين الصحاب القراب. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it if you hear it between close friends. Only understand it if you hear it; do not say it to a manager or a stranger.", "Mon reuf vient demain.", "B1"],
  ["slang-verlan", "C'est méchant, c'est fort", "C'est chanmé", "understand", "هاد الشي قوي ورائع، والكلمة مقلوبة ومعناها تبدل.", "That is strong and great; the word is reversed and its meaning changed.", "فهمها عند الشباب، حيت المعنى هنا مدح ماشي ذم. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it from young people, because here it is praise, not blame. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est chanmé, ton dessin !", "B1"],
  ["slang-verlan", "J'ai la rage", "J'ai le seum", "understand", "عندي غضب وغيظ كبير من شي حاجة وقعات.", "I have great anger and frustration about something that happened.", "فهمها غير، وقول الصيغة الآمنة إلا بغيتي تشرح بلا قسوة. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it, and use the safe form to explain without harshness. Only understand it if you hear it; do not say it to a manager or a stranger.", "J'ai le seum, j'ai loupé le train.", "B1"],
  ["slang-verlan", "J'ai faim", "J'ai la dalle", "street", "عندي الجوع وبغيت ناكل.", "I am hungry and want to eat.", "مع الصحاب قبل العشاء، بصيغة خفيفة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends before dinner, in a light form. Say it only with friends and people close to you, not with a manager.", "J'ai la dalle, on mange ?", "B1"],
  ["slang-verlan", "Il est riche", "Il est blindé", "understand", "عندو فلوس كثيرة، بصيغة شبابية.", "He has a lot of money, in youth style.", "فهمها غير، وما تهضرش على فلوس الناس قدامهم. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it; do not talk about people's money in front of them. Only understand it if you hear it; do not say it to a manager or a stranger.", "Il est blindé, lui.", "B1"],
  ["slang-verlan", "C'est difficile", "C'est la galère", "street", "هاد الشي صعيب وفيه تعب كبير.", "That is hard and full of trouble.", "مع الصحاب على السكن ولا الخدمة ولا الأوراق. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about housing, work or papers. Say it only with friends and people close to you, not with a manager.", "C'est la galère pour le logement.", "A2"],
  ["slang-verlan", "Une chose", "Un truc", "safe", "شي حاجة ما عارفش سميتها بالضبط.", "A thing whose exact name you do not know.", "ملي كتنسى سمية شي أداة وكتوريها بيدك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you forget a tool's name and point at it. This is safe to say to anyone.", "C'est quoi, ce truc ?", "A1"],
  ["slang-verlan", "Franchement", "Franchement, écoute", "street", "بصراحة، سمعني مزيان قبل ما تجاوب.", "Honestly, listen well before answering.", "مع الصحاب ملي كتبغي تقول رأيك بلا لف. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when you want to give your opinion directly. Say it only with friends and people close to you, not with a manager.", "Franchement, écoute, c'est une bonne idée.", "A2"],
  // arabic-youth
  ["arabic-youth", "Salut !", "Wesh !", "understand", "سلام، تحية شبابية أصلها من كلمة عربية كتسول على الحال.", "Hi, a youth greeting whose origin is an Arabic word asking how things are.", "فهمها واحترم أصلها، وقولها غير مع صحاب قراب كيستعملوها، وماشي مع المسؤول. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it and respect its origin; say it only with close friends who use it, not with a manager. Only understand it if you hear it; do not say it to a manager or a stranger.", "Wesh ! Ça va, toi ?", "B1"],
  ["arabic-youth", "Mon ami", "Sahbi", "street", "صاحبي، وأصلها من العربية وولات معروفة عند الشباب.", "My friend, from Arabic and now known among young people.", "مع صاحب قريب كيعرف أصل الكلمة وكيحبها، وماشي مع واحد غريب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With a close friend who knows the word's origin and likes it, not with a stranger. Say it only with friends and people close to you, not with a manager.", "Merci, sahbi, t'es au top.", "B1"],
  ["arabic-youth", "Mon frère", "Khoya", "street", "خويا، وأصلها من العربية وتقال بمحبة.", "My brother, from Arabic and said with affection.", "مع صاحب قريب بزاف كتحسبو بحال خوك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With a very close friend you count like your brother. Say it only with friends and people close to you, not with a manager.", "Khoya, viens, on mange.", "B1"],
  ["arabic-youth", "Je te jure", "Wallah", "understand", "كنحلف بالله، وهي كلمة دينية خاصها الاحترام.", "I swear by God, a religious word that deserves respect.", "فهمها واحترمها، وما تستعملهاش في الضحك ولا في الخدمة. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand and respect it; do not use it in jokes or at work. Only understand it if you hear it; do not say it to a manager or a stranger.", "Wallah, c'est vrai.", "B1"],
  ["arabic-youth", "Dieu merci", "Hamdoulillah", "safe", "الحمد لله، شكر لله على الخير.", "Thank God, gratitude to God for good.", "تقدر تقولها باحترام ملي كتشكر الله على نعمة ولا نجاة. هادي آمنة وتقدر تقولها مع أي واحد.", "You can say it respectfully when thanking God for a blessing or safety. This is safe to say to anyone.", "Hamdoulillah, tout va bien.", "A2"],
  ["arabic-youth", "Si Dieu le veut", "Inchallah", "safe", "إن شاء الله، إلا بغى الله غادي يوقع هاد الشي.", "God willing, if God wills this will happen.", "معروفة عند بزاف ديال الناس هنا، وقولها بنية صادقة واحترام. هادي آمنة وتقدر تقولها مع أي واحد.", "Known by many people here; say it with sincere intention and respect. This is safe to say to anyone.", "Inchallah, on se voit demain.", "A2"],
  ["arabic-youth", "Que Dieu bénisse", "Mashallah", "safe", "ما شاء الله، كلمة فرح وحماية من الحسد.", "God has willed it, a word of joy and protection from envy.", "ملي كتشوف نجاح ولا طفل ولا خبر مزيان وكتبغي تبارك. هادي آمنة وتقدر تقولها مع أي واحد.", "When you see success, a child or good news and want to bless it. This is safe to say to anyone.", "Mashallah, quel beau travail !", "A2"],
  ["arabic-youth", "Au nom de Dieu", "Bismillah", "safe", "بسم الله، كتبدا بيها الماكلة ولا العمل.", "In God's name, you begin food or work with it.", "قبل الماكلة مع ناس كيعرفو معناها وكيحترموه. هادي آمنة وتقدر تقولها مع أي واحد.", "Before food with people who know and respect its meaning. This is safe to say to anyone.", "Bismillah, bon appétit.", "A2"],
  ["arabic-youth", "Paix sur toi", "Salam", "street", "سلام عليك، تحية فيها الأمن والسلام.", "Peace upon you, a greeting of safety and peace.", "مع الصحاب والناس اللي كيعرفو التحية وكيردوها بمحبة. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends and people who know the greeting and return it warmly. Say it only with friends and people close to you, not with a manager.", "Salam, ça va ?", "A2"],
  ["arabic-youth", "Le pays d'origine", "Le bled", "understand", "البلاد الأصلية ولا القرية اللي جيتي منها.", "The home country or village you came from.", "فهمها بحذر، حيت تقدر تكون بمحبة ولا بسخرية على حساب النبرة والشخص. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it carefully, because it can be affectionate or mocking depending on tone and person. Only understand it if you hear it; do not say it to a manager or a stranger.", "Il part au bled cet été.", "B1"],
  ["arabic-youth", "Quelle honte", "La hchouma", "understand", "يا للحشومة، عيب كبير قدام الناس.", "What a shame, a great disgrace before people.", "فهمها عند العائلات والشباب، وقولها غير إلا فهمتي ثقلها. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it in families and among young people; say it only if you grasp its weight. Only understand it if you hear it; do not say it to a manager or a stranger.", "La hchouma, devant tout le monde !", "B1"],
  ["arabic-youth", "J'ai la rage", "Le seum", "understand", "الغيظ والغضب، وأصل الكلمة من السم.", "Frustration and anger; the word's origin is poison.", "فهمها واحترم أصلها، وقول الصيغة الآمنة إلا بغيتي تشرح غضبك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it and respect its origin; use the safe form to explain your anger. Only understand it if you hear it; do not say it to a manager or a stranger.", "Il a le seum aujourd'hui.", "B1"],
  ["arabic-youth", "Ça suffit", "Khalass", "understand", "صافي سالينا، ما بقيتش بغيت نكمل.", "Enough, we are done, I do not want to continue.", "فهمها عند بعض الشباب، وقول الصيغة الآمنة مع الناس اللي ما كتعرفهمش. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it from some young people, and use the safe form with people you do not know. Only understand it if you hear it; do not say it to a manager or a stranger.", "Khalass, on arrête là.", "B1"],
  ["arabic-youth", "C'est fini, c'est bon", "Safi", "understand", "صافي، سالا الأمر وكلشي مزيان.", "Done, the matter is finished and all is well.", "فهمها عند ناس من المغرب العربي، واحترم اختلاف اللهجات. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it from people of the Maghreb, and respect dialect differences. Only understand it if you hear it; do not say it to a manager or a stranger.", "Safi, c'est bon, on y va.", "B1"],
  ["arabic-youth", "Soi-disant", "Zerma", "understand", "زعما، كيدعي بلي هاد الشي صحيح.", "Supposedly, claiming this is true.", "فهمها عند الشباب ملي كيشكو في خبر ولا وعد. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it from young people when they doubt news or a promise. Only understand it if you hear it; do not say it to a manager or a stranger.", "Zerma, il vient demain.", "B1"],
  ["arabic-youth", "Bon appétit, à ta santé", "Bsahtek", "safe", "بالصحة، كلمة تهنئة على الماكلة ولا على شي جديد.", "To your health, congratulations for food or something new.", "من بعد الماكلة ولا ملي صاحبك كيشري شي حاجة جديدة. هادي آمنة وتقدر تقولها مع أي واحد.", "After food or when your friend buys something new. This is safe to say to anyone.", "Bsahtek, le nouveau manteau !", "A2"],
  ["arabic-youth", "Félicitations", "Mabrouk", "safe", "مبارك عليك، تهنئة بالنجاح ولا الفرح.", "Blessed congratulations for success or joy.", "ملي صاحبك كينجح ولا كيتزوج ولا كيولد عندو طفل. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend succeeds, marries or has a child. This is safe to say to anyone.", "Mabrouk pour ton travail !", "A2"],
  ["arabic-youth", "La fête de l'Aïd", "L'Aïd", "safe", "عيد ديني فيه الفرح والزيارة والماكلة مع العائلة.", "A religious festival of joy, visits and food with family.", "معروفة هنا، وتقدر تشرحها بلطف إلا سولك واحد. هادي آمنة وتقدر تقولها مع أي واحد.", "Known here, and you can explain it gently if someone asks. This is safe to say to anyone.", "L'Aïd, on mange en famille.", "A2"],
  ["arabic-youth", "Le mois de jeûne", "Le ramadan", "safe", "شهر الصيام والصلاة والعطاء.", "The month of fasting, prayer and giving.", "معروف هنا، وشرحو باحترام إلا سولك زميل في الخدمة. هادي آمنة وتقدر تقولها مع أي واحد.", "Known here; explain it respectfully if a colleague asks. This is safe to say to anyone.", "Pendant le ramadan, je jeûne.", "A2"],
  ["arabic-youth", "C'est interdit par la religion", "C'est haram", "understand", "هاد الشي حرام وممنوع في الدين.", "This is forbidden in religion.", "فهمها واحترمها، وما تستعملهاش للسخرية من الناس. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand and respect it; do not use it to mock people. Only understand it if you hear it; do not say it to a manager or a stranger.", "Pour lui, c'est haram.", "B1"],
  ["arabic-youth", "C'est permis", "C'est halal", "safe", "هاد الشي حلال ومسموح في الدين، خصوصا في الماكلة.", "This is permitted in religion, especially in food.", "معروفة في المحلات والمطاعم هنا، وسول عليها بلطف. هادي آمنة وتقدر تقولها مع أي واحد.", "Known in shops and restaurants here; ask about it politely. This is safe to say to anyone.", "C'est halal, cette viande ?", "A2"],
  ["arabic-youth", "Un plat de semoule", "Un couscous", "safe", "طبق معروف بالسميد والخضرة واللحم ولا الدجاج.", "A well-known dish of semolina, vegetables and meat or chicken.", "في المطاعم ومع الصحاب ملي كتعرض عليهم يذوقو. هادي آمنة وتقدر تقولها مع أي واحد.", "In restaurants and with friends when you invite them to taste. This is safe to say to anyone.", "Un couscous, ça te dit vendredi ?", "A1"],
  ["arabic-youth", "Un plat mijoté", "Un tajine", "safe", "طبق كيطيب بشوية في إناء من الطين.", "A dish cooked slowly in a clay pot.", "ملي كتشرح ماكلة بلادك لصاحب جديد. هادي آمنة وتقدر تقولها مع أي واحد.", "When you explain your country's food to a new friend. This is safe to say to anyone.", "Un tajine au poulet, c'est trop bon.", "A2"],
  ["arabic-youth", "La pipe à eau", "La chicha", "understand", "أداة تدخين معروفة عند بعض الشباب.", "A smoking pipe known among some young people.", "فهمها غير، وما تحتاجش تقولها في الخدمة ولا مع العائلة. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it; you do not need to say it at work or with family. Only understand it if you hear it; do not say it to a manager or a stranger.", "Ils fument la chicha dehors.", "B1"],
  ["arabic-youth", "Une personne du pays d'origine", "Un bledard", "understand", "واحد جاي من البلاد، وتقدر تكون كلمة جارحة.", "Someone from the home country, and it can be a hurtful word.", "فهمها غير وما تقولهاش أبدا، حيت تقدر تجرح وتحتقر. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it and never say it, because it can hurt and demean. Only understand it if you hear it; do not say it to a manager or a stranger.", "Ne dis pas bledard, c'est blessant.", "B1"],
  ["arabic-youth", "Une personne d'origine arabe", "Un beur", "understand", "واحد من أصل عربي، والكلمة مقلوبة وفيها نقاش.", "A person of Arab origin; the word is reversed and debated.", "فهمها بحذر وما تلصقهاش بواحد غريب، حيت بعض الناس ما كيبغيوهاش. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it carefully and do not label a stranger with it, because some people dislike it. Only understand it if you hear it; do not say it to a manager or a stranger.", "Il se dit beur, lui-même.", "B1"],
  ["arabic-youth", "Une personne d'origine arabe", "Un rebeu", "understand", "واحد من أصل عربي، بصيغة شبابية مقلوبة مرة أخرى.", "A person of Arab origin, in a youth form reversed again.", "فهمها بحذر وما تستعملهاش على واحد ما كتعرفش رأيو فيها. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it carefully and do not use it about someone whose view you do not know. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est un rebeu du quartier.", "B1"],
  ["arabic-youth", "J'aime beaucoup", "Je kiffe", "street", "كنبغي بزاف، وأصل الكلمة من متعة ونشوة عند العرب.", "I love a lot; the word's origin is pleasure among Arabs.", "مع الصحاب على أغنية ولا مكان كتعجبك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends about a song or place you like. Say it only with friends and people close to you, not with a manager.", "Je kiffe cette ville.", "B1"],
  ["arabic-youth", "C'est le désordre", "C'est la dawa", "understand", "هاد الشي فيه الفوضى والضجيج وقلة النظام.", "This is chaos, noise and lack of order.", "فهمها عند الشباب ملي المكان عامرة ومخلطة. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it from young people when a place is full and messy. Only understand it if you hear it; do not say it to a manager or a stranger.", "C'est la dawa dans la rue.", "B1"],
  ["arabic-youth", "Rien du tout", "Walou", "understand", "والو، ما كاين حتى حاجة.", "Nothing at all, there is nothing.", "فهمها عند بعض الشباب، وقول الصيغة الآمنة مع الغرباء. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it from some young people, and use the safe form with strangers. Only understand it if you hear it; do not say it to a manager or a stranger.", "Walou, y'a rien ici.", "B1"],
  ["arabic-youth", "Allons-y", "Yallah", "street", "يالله، تحركو دابا بلا تأخير.", "Let us go, move now without delay.", "مع الصحاب ملي الوقت جا وبغيتو تتحركو بجوج. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With friends when the time has come and you want to move together. Say it only with friends and people close to you, not with a manager.", "Yallah, on y va !", "A2"],
  ["arabic-youth", "Merci, à ta santé", "Saha", "understand", "شكرا وبالصحة، كلمة من لهجات المغرب العربي فيها الدعاء بالصحة.", "Thank you and to your health, a Maghrebi dialect word wishing health.", "فهمها واحترم اختلاف اللهجات، وقولها غير مع ناس كيعرفوها وكيحبوها. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Understand it and respect dialect differences; say it only with people who know and like it. Only understand it if you hear it; do not say it to a manager or a stranger.", "Saha pour le café !", "B1"],
  // conflict
  ["conflict", "Restez calme, s'il vous plaît", "Calme-toi, respire", "safe", "بقى هادئ وتنفس بشوية، من فضلك.", "Stay calm and breathe slowly, please.", "ملي صاحبك معصب وكتبغي تهدنو بلا صراخ. هادي آمنة وتقدر تقولها مع أي واحد.", "When your friend is angry and you want to calm him without shouting. This is safe to say to anyone.", "Calme-toi, respire, ça va aller.", "A1"],
  ["conflict", "Je ne veux pas de problème", "Je veux pas de problème", "safe", "ما بغيت حتى مشكل مع حتى واحد.", "I do not want any problem with anyone.", "ملي واحد كيبدا يتعصب وانت بغيتي تخرج بسلام. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone starts getting angry and you want to leave in peace. This is safe to say to anyone.", "Je veux pas de problème, pardon.", "A1"],
  ["conflict", "Pardon, c'est ma faute", "Pardon, c'est ma faute, vraiment", "safe", "سمح ليا، الغلط ديالي أنا بالصح.", "Sorry, the fault is truly mine.", "ملي كتغلط وكتعترف بلا ما تبرر بزاف. هادي آمنة وتقدر تقولها مع أي واحد.", "When you make a mistake and admit it without many excuses. This is safe to say to anyone.", "Pardon, c'est ma faute, vraiment.", "A1"],
  ["conflict", "Excusez-moi", "Excuse-moi, pardon", "safe", "سمح ليا على الإزعاج ولا الغلط.", "Forgive me for the disturbance or mistake.", "ملي كتصادم مع واحد في الزنقة ولا الصف. هادي آمنة وتقدر تقولها مع أي واحد.", "When you bump into someone in the street or line. This is safe to say to anyone.", "Excuse-moi, pardon, je passe.", "A1"],
  ["conflict", "Laissez-moi tranquille", "Laisse-moi tranquille", "street", "خليني في حالي وما تقربش مني.", "Leave me alone and do not come near me.", "قولها بحزم وهدوء إلا واحد بقى كيضايقك، ومن بعد بعد منو. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "Say it firmly and calmly if someone keeps bothering you, then move away. Say it only with friends and people close to you, not with a manager.", "Laisse-moi tranquille, s'il te plaît.", "A2"],
  ["conflict", "Parle-moi calmement, s'il te plaît", "Me parle pas comme ça", "street", "ما تهضرش معايا بهاد الطريقة القاصحة.", "Do not speak to me in that harsh way.", "مع واحد قريب منك كيصرخ، وبصوت هادئ بلا ما ترد الصراخ. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With someone near you who shouts, in a calm voice without shouting back. Say it only with friends and people close to you, not with a manager.", "Me parle pas comme ça, calme-toi.", "A2"],
  ["conflict", "Tu m'agaces", "Tu me saoules", "understand", "أنت كتقلقني وكتعيي راسي بكلامك.", "You annoy me and tire my head with your words.", "كلمة قاصحة، فهمها وما تقولهاش للمسؤول ولا لواحد غريب. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "A harsh word: understand it, do not say it to a manager or stranger. Only understand it if you hear it; do not say it to a manager or a stranger.", "Tu me saoules, arrête.", "B1"],
  ["conflict", "Silence, s'il te plaît", "Tais-toi", "understand", "سكت، بصيغة قاصحة وجارحة.", "Be quiet, in a harsh and hurtful form.", "فهمها غير وما تقولهاش، حيت كتجرح وكتكبر المشكل. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it and do not say it, because it hurts and grows the problem. Only understand it if you hear it; do not say it to a manager or a stranger.", "Tais-toi, il a dit, en colère.", "B1"],
  ["conflict", "Partez, s'il vous plaît", "Dégage", "understand", "سير من هنا، بصيغة قاصحة وجارحة.", "Go away from here, in a harsh and hurtful form.", "فهمها غير وما تقولهاش، وبعد من المكان إلا سمعتيها. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it and do not say it; leave the place if you hear it. Only understand it if you hear it; do not say it to a manager or a stranger.", "Dégage, il a crié.", "B1"],
  ["conflict", "Va-t'en", "Casse-toi", "understand", "سير وخلي المكان، بصيغة قاصحة بزاف.", "Go and leave the place, in a very harsh form.", "فهمها غير وما تقولهاش أبدا، حيت تقدر تبدا عراك. فهمها غير إلا سمعتيها، وما تقولهاش للمسؤول ولا لواحد ما كتعرفوش.", "Only understand it and never say it, because it can start a fight. Only understand it if you hear it; do not say it to a manager or a stranger.", "Casse-toi, il a dit, très en colère.", "B1"],
  ["conflict", "Arrête, s'il te plaît", "Arrête, s'il te plaît, ça suffit", "safe", "حبس هاد الشي، من فضلك، صافي كفاية.", "Stop this, please, enough now.", "ملي واحد كيعاود نفس الإزعاج وكتبغي توقفو بهدوء. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone repeats the same bother and you want to stop it calmly. This is safe to say to anyone.", "Arrête, s'il te plaît, ça suffit.", "A1"],
  ["conflict", "Ça suffit", "Ça suffit, là", "safe", "صافي، وصلنا للحد وما نزيدوش.", "Enough, we reached the limit and go no further.", "بحزم وهدوء ملي الكلام كيولي جارح. هادي آمنة وتقدر تقولها مع أي واحد.", "Firmly and calmly when words become hurtful. This is safe to say to anyone.", "Ça suffit, là, on arrête.", "A1"],
  ["conflict", "Je m'en vais", "Je pars, c'est mieux", "safe", "غادي نمشي، هادا أحسن لينا بجوج.", "I am leaving, that is better for both of us.", "ملي المشكل كيكبر والخروج بسلام هو الحل. هادي آمنة وتقدر تقولها مع أي واحد.", "When the problem grows and leaving in peace is the solution. This is safe to say to anyone.", "Je pars, c'est mieux, bonne journée.", "A1"],
  ["conflict", "On peut parler calmement", "On parle calmement, d'accord ?", "safe", "نقدرو نهضرو بهدوء ونسمعو بعضياتنا، متافق؟", "We can talk calmly and listen to each other, agreed?", "ملي كتبغي تصلح سوء فهم بلا صراخ. هادي آمنة وتقدر تقولها مع أي واحد.", "When you want to fix a misunderstanding without shouting. This is safe to say to anyone.", "On parle calmement, d'accord ?", "A2"],
  ["conflict", "Je n'ai rien fait", "J'ai rien fait, moi", "safe", "أنا ما درت حتى حاجة خايبة.", "I did nothing bad.", "ملي واحد كيتهمك ظلما وكتجاوب بهدوء. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone accuses you unfairly and you answer calmly. This is safe to say to anyone.", "J'ai rien fait, moi, pardon.", "A1"],
  ["conflict", "Ce n'est pas moi", "C'est pas moi", "safe", "ماشي أنا اللي درت هاد الشي.", "It was not me who did that.", "ملي الغلط ديال واحد آخر وكتوضح بلا عصبية. هادي آمنة وتقدر تقولها مع أي واحد.", "When the mistake is someone else's and you clarify without anger. This is safe to say to anyone.", "C'est pas moi, demande à Karim.", "A1"],
  ["conflict", "Faites attention", "Fais attention, pardon", "safe", "رد بالك، وسمح ليا على الإزعاج.", "Watch out, and sorry for the disturbance.", "ملي واحد قريب يتصادم معاك في الصف ولا الباب. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone is about to bump into you in the line or door. This is safe to say to anyone.", "Fais attention, pardon.", "A1"],
  ["conflict", "Vous m'avez bousculé", "Tu m'as bousculé, là", "street", "دفعتي بيا في الزحام وما اعتذرتيش.", "You pushed me in the crowd and did not apologise.", "قولها بهدوء لواحد في عمرك، ومن بعد كمل طريقك. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "Say it calmly to someone your age, then continue your way. Say it only with friends and people close to you, not with a manager.", "Tu m'as bousculé, là, pardon ?", "A2"],
  ["conflict", "Je vais appeler la police", "J'appelle la police", "safe", "غادي نعيط للشرطة إلا بقى الخطر.", "I will call the police if danger remains.", "غير في خطر حقيقي، ماشي في خلاف صغير. هادي آمنة وتقدر تقولها مع أي واحد.", "Only in real danger, not in a small disagreement. This is safe to say to anyone.", "J'appelle la police, arrêtez !", "A2"],
  ["conflict", "Aidez-moi !", "Au secours !", "safe", "عاونوني، أنا في خطر دابا.", "Help me, I am in danger now.", "في خطر حقيقي ملي كتحتاج الناس يجيو بسرعة. هادي آمنة وتقدر تقولها مع أي واحد.", "In real danger when you need people to come quickly. This is safe to say to anyone.", "Au secours ! Aidez-moi !", "A1"],
  ["conflict", "Laissez-moi passer, s'il vous plaît", "Laissez-moi passer, merci", "safe", "خليوني ندوز، من فضلكم، شكرا.", "Let me pass, please, thank you.", "ملي الطريق مسدودة بالناس وبغيتي تخرج بسلام. هادي آمنة وتقدر تقولها مع أي واحد.", "When the way is blocked by people and you want to leave in peace. This is safe to say to anyone.", "Laissez-moi passer, merci.", "A1"],
  ["conflict", "Ne me touche pas", "Me touche pas", "street", "ما تقيسنيش بيدك، بعد مني.", "Do not touch me with your hand, move away.", "بحزم وهدوء إلا واحد قرب منك بلا إذن، ومن بعد بعد. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "Firmly and calmly if someone comes near without permission, then move away. Say it only with friends and people close to you, not with a manager.", "Me touche pas, s'il te plaît.", "A2"],
  ["conflict", "Je suis vraiment désolé", "Pardon, je suis vraiment désolé", "safe", "سمح ليا، أنا آسف من قلبي على الغلط.", "Forgive me, I am truly sorry for the mistake.", "ملي الغلط ديالك وبغيتي تصلح العلاقة. هادي آمنة وتقدر تقولها مع أي واحد.", "When the mistake is yours and you want to repair the relationship. This is safe to say to anyone.", "Pardon, je suis vraiment désolé.", "A1"],
  ["conflict", "C'est un malentendu", "C'est un malentendu, pardon", "safe", "هادا غير سوء فهم، سمح ليا على الخلط.", "This is only a misunderstanding, sorry for the confusion.", "ملي الكلمات تفهمات غلط بين جوج ديال الناس. هادي آمنة وتقدر تقولها مع أي واحد.", "When words were understood wrongly between two people. This is safe to say to anyone.", "C'est un malentendu, pardon.", "A2"],
  ["conflict", "On oublie ça", "On laisse tomber", "safe", "ننساو هاد الخلاف ونكملو بسلام.", "Let us forget this disagreement and continue in peace.", "ملي الموضوع صغير وما يستاهلش يكبر. هادي آمنة وتقدر تقولها مع أي واحد.", "When the matter is small and not worth growing. This is safe to say to anyone.", "On laisse tomber, d'accord ?", "A2"],
  ["conflict", "Tu exagères", "Tu exagères, là", "street", "أنت كتكبر الموضوع أكثر من حجمو.", "You are making the matter bigger than it is.", "مع صاحب قريب وبضحكة خفيفة، ماشي مع غريب معصب. قولها غير مع الصحاب والناس اللي قراب منك، ماشي مع المسؤول.", "With a close friend and a light smile, not with an angry stranger. Say it only with friends and people close to you, not with a manager.", "Tu exagères, là, calme-toi.", "A2"],
  ["conflict", "C'est injuste", "C'est pas juste", "safe", "هاد الشي ماشي عادل وما فيهش حق.", "This is not fair and has no justice.", "ملي كتحس بالظلم وكتبغي تعبر بهدوء. هادي آمنة وتقدر تقولها مع أي واحد.", "When you feel injustice and want to express it calmly. This is safe to say to anyone.", "C'est pas juste, écoute-moi.", "A1"],
  ["conflict", "Je ne suis pas d'accord", "Je suis pas d'accord", "safe", "أنا ما متافقش مع هاد الرأي.", "I do not agree with this opinion.", "في نقاش هادئ مع زميل ولا صاحب. هادي آمنة وتقدر تقولها مع أي واحد.", "In a calm discussion with a colleague or friend. This is safe to say to anyone.", "Je suis pas d'accord, mais je t'écoute.", "A1"],
  ["conflict", "Écoutez-moi", "Écoute-moi, s'il te plaît", "safe", "سمعني حتى نسالي، من فضلك.", "Listen to me until I finish, please.", "ملي واحد كيقطع كلامك وانت كتشرح موقفك. هادي آمنة وتقدر تقولها مع أي واحد.", "When someone cuts your words while you explain your position. This is safe to say to anyone.", "Écoute-moi, s'il te plaît, deux minutes.", "A1"],
  ["conflict", "Je comprends, mais...", "Je comprends, mais écoute", "safe", "أنا فاهمك، ولكن سمع وجهة نظري حتى هي.", "I understand you, but listen to my view too.", "في خلاف هادئ باش ما يولي حتى واحد عدو للآخر. هادي آمنة وتقدر تقولها مع أي واحد.", "In a calm disagreement so nobody becomes an enemy. This is safe to say to anyone.", "Je comprends, mais écoute, c'est pas ma faute.", "A2"],
  ["conflict", "D'accord, on arrête", "D'accord, on s'arrête là", "safe", "صافي متافقين، نوقفو الخلاف هنا.", "Agreed, we stop the disagreement here.", "ملي بجوجكم عييتو وبغيتو السلام. هادي آمنة وتقدر تقولها مع أي واحد.", "When both of you are tired and want peace. This is safe to say to anyone.", "D'accord, on s'arrête là.", "A1"],
  ["conflict", "Bonne journée, au revoir", "Bonne journée, je pars", "safe", "نهارك سعيد، أنا غادي نمشي بسلام.", "Have a good day, I am leaving in peace.", "وداع هادئ كيقطع الخلاف بلا إهانة. هادي آمنة وتقدر تقولها مع أي واحد.", "A calm goodbye that cuts the disagreement without insult. This is safe to say to anyone.", "Bonne journée, je pars, au revoir.", "A1"],
];
const streetCounters = new Map<StreetCategoryId, number>();
export const streetPhrases: StreetPhrase[] = streetRows.map(([category, safe, street, register, meaningDarija, meaningEn, whenDarija, whenEn, example, level]) => {
  const n = (streetCounters.get(category) ?? 0) + 1;
  streetCounters.set(category, n);
  return { id: `${category}-${n}`, category, safe, street, register, meaningDarija, meaningEn, whenDarija, whenEn, example, level };
});
export interface StreetDialogueLine { speaker: "user"|"other"; name: string; fr: string; register: StreetRegister; noteDarija?: string }
export interface StreetDialogue { id: string; category: StreetCategoryId; titleDarija: string; titleEn: string; settingDarija: string; lines: StreetDialogueLine[] }
export const streetDialogues: StreetDialogue[] = [
  {"id": "reactions-dialogue-1", "category": "reactions", "titleDarija": "خبر مفاجئ", "titleEn": "Surprising news", "settingDarija": "آدم كيسمع خبر جديد من لينا في القهوة.", "lines": [{"speaker": "other", "name": "Lina", "fr": "Tu sais quoi ? J'ai trouvé un travail !", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Ah bon ? C'est génial !", "register": "safe", "noteDarija": "هنا التعجب والفرح في نفس الوقت."}, {"speaker": "other", "name": "Lina", "fr": "Oui, je commence lundi.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Bravo, bien joué ! Bon courage.", "register": "safe"}, {"speaker": "other", "name": "Lina", "fr": "Merci, je suis trop contente.", "register": "safe"}]},
  {"id": "reactions-dialogue-2", "category": "reactions", "titleDarija": "نهار عيان", "titleEn": "A tiring day", "settingDarija": "آدم راجع من الخدمة وكيهضر مع كريم.", "lines": [{"speaker": "other", "name": "Karim", "fr": "Ça va, toi ?", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Je suis crevé, j'ai bossé toute la journée.", "register": "street", "noteDarija": "هاد الكلمة على العياء تقال مع الصحاب غير."}, {"speaker": "other", "name": "Karim", "fr": "T'inquiète, repose-toi ce soir.", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Carrément, je rentre, je suis mort.", "register": "street"}]},
  {"id": "reactions-dialogue-3", "category": "reactions", "titleDarija": "ثمن غالي", "titleEn": "An expensive price", "settingDarija": "آدم وصوفي كيشوفو ثمن في محل.", "lines": [{"speaker": "other", "name": "Sophie", "fr": "Regarde, c'est cinquante euros.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Tu rigoles ? C'est trop cher !", "register": "safe"}, {"speaker": "other", "name": "Sophie", "fr": "Oui, c'est pas possible.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Dommage, il est beau.", "register": "safe"}, {"speaker": "other", "name": "Sophie", "fr": "On cherche ailleurs, allez.", "register": "safe"}]},
  {"id": "contractions-dialogue-1", "category": "contractions", "titleDarija": "فين أنت", "titleEn": "Where are you", "settingDarija": "آدم كيعيط لياسين في الهاتف.", "lines": [{"speaker": "user", "name": "Adam", "fr": "T'es où, là ?", "register": "safe", "noteDarija": "سؤال قصير وعادي في الهضرة اليومية."}, {"speaker": "other", "name": "Yassine", "fr": "Chuis devant la gare.", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "J'arrive, deux secondes.", "register": "safe"}, {"speaker": "other", "name": "Yassine", "fr": "D'accord, je t'attends.", "register": "safe"}]},
  {"id": "contractions-dialogue-2", "category": "contractions", "titleDarija": "ما عارفش", "titleEn": "I do not know", "settingDarija": "لينا كتسول آدم على الطريق.", "lines": [{"speaker": "other", "name": "Lina", "fr": "Tu sais où est le marché ?", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Chais pas, demande à Nadia.", "register": "street", "noteDarija": "هاد الاختصار مع الصحاب غير، وماشي في مقابلة الخدمة."}, {"speaker": "other", "name": "Lina", "fr": "Elle vient pas ce soir.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "C'est pas grave, on cherche ensemble.", "register": "safe"}]},
  {"id": "contractions-dialogue-3", "category": "contractions", "titleDarija": "غادي نمشيو", "titleEn": "We are going", "settingDarija": "آدم وكريم كيقررو يخرجو من الدار.", "lines": [{"speaker": "other", "name": "Karim", "fr": "On va où, là ?", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "J'vais au marché, tu viens ou pas ?", "register": "street"}, {"speaker": "other", "name": "Karim", "fr": "Carrément, j'arrive.", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Allez, vas-y, fonce !", "register": "street", "noteDarija": "تشجيع خفيف بين الصحاب."}, {"speaker": "other", "name": "Karim", "fr": "Chuis prêt !", "register": "street"}]},
  {"id": "friends-dialogue-1", "category": "friends", "titleDarija": "قهوة مع صوفي", "titleEn": "Coffee with Sophie", "settingDarija": "آدم كيعرض على صوفي تشرب قهوة.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Un café, ça te dit ?", "register": "safe"}, {"speaker": "other", "name": "Sophie", "fr": "Avec plaisir, merci.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "T'es libre ce soir aussi ?", "register": "safe"}, {"speaker": "other", "name": "Sophie", "fr": "Oui, on se fait un truc à manger ?", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Carrément, à toute !", "register": "street"}]},
  {"id": "friends-dialogue-2", "category": "friends", "titleDarija": "صاحب عيان", "titleEn": "A tired friend", "settingDarija": "كريم كيبان عيان وآدم كيطمنو.", "lines": [{"speaker": "user", "name": "Adam", "fr": "T'as l'air crevé, ça va ?", "register": "street"}, {"speaker": "other", "name": "Karim", "fr": "Je bosse demain tôt.", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Repose-toi, je suis là, t'inquiète.", "register": "street", "noteDarija": "كلام دافئ كيبين بلي أنت حدا صاحبك."}, {"speaker": "other", "name": "Karim", "fr": "Merci, t'es un vrai ami.", "register": "safe"}]},
  {"id": "friends-dialogue-3", "category": "friends", "titleDarija": "عيد ميلاد نادية", "titleEn": "Nadia's birthday", "settingDarija": "آدم كيهنئ نادية في نهار عيد ميلادها.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Bon anniv' ! On fête ça ?", "register": "street"}, {"speaker": "other", "name": "Nadia", "fr": "Merci ! Samedi soir, chez moi.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Je passe chez toi, promis.", "register": "safe"}, {"speaker": "other", "name": "Nadia", "fr": "Super, à plus !", "register": "safe"}]},
  {"id": "street-transport-dialogue-1", "category": "street-transport", "titleDarija": "تالف في الحي", "titleEn": "Lost in the neighbourhood", "settingDarija": "آدم تالف وكيسول واحد في الزنقة.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Pardon, c'est où, la gare ?", "register": "safe", "noteDarija": "سؤال مهذب يقدر يتقال مع أي واحد."}, {"speaker": "other", "name": "Sophie", "fr": "C'est à gauche, là, après le pont.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "C'est loin, là ?", "register": "safe"}, {"speaker": "other", "name": "Sophie", "fr": "Non, c'est à cinq minutes à pied.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Merci beaucoup !", "register": "safe"}]},
  {"id": "street-transport-dialogue-2", "category": "street-transport", "titleDarija": "قطار عامر", "titleEn": "A full train", "settingDarija": "آدم وياسين في المحطة في وقت الزحام.", "lines": [{"speaker": "other", "name": "Yassine", "fr": "Regarde, le train arrive.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "C'est blindé, on attend le prochain ?", "register": "street", "noteDarija": "هاد الكلمة على الزحام تقال مع الصحاب."}, {"speaker": "other", "name": "Yassine", "fr": "Oui, je suis à la bourre mais bon.", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "T'inquiète, y'a un train dans cinq minutes.", "register": "safe"}]},
  {"id": "street-transport-dialogue-3", "category": "street-transport", "titleDarija": "نهبط هنا", "titleEn": "Getting off here", "settingDarija": "آدم في الحافلة وقرب يوصل.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Pardon, je descends là.", "register": "safe"}, {"speaker": "other", "name": "Lina", "fr": "Attention, ça ferme !", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Merci, je passe, pardon.", "register": "safe"}, {"speaker": "other", "name": "Lina", "fr": "À plus, bonne journée !", "register": "safe"}]},
  {"id": "shops-money-dialogue-1", "category": "shops-money", "titleDarija": "في السوق", "titleEn": "At the market", "settingDarija": "آدم كيشري الخضرة من السوق.", "lines": [{"speaker": "user", "name": "Adam", "fr": "C'est combien, les tomates ?", "register": "safe"}, {"speaker": "other", "name": "Mme Leroy", "fr": "Trois euros le kilo.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Un kilo, merci. Vous pouvez faire un prix ?", "register": "street", "noteDarija": "طلب التخفيض يكون بابتسامة وبلا إلحاح."}, {"speaker": "other", "name": "Mme Leroy", "fr": "D'accord, deux euros cinquante.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Merci, en espèces, voilà.", "register": "safe"}]},
  {"id": "shops-money-dialogue-2", "category": "shops-money", "titleDarija": "قياس أكبر", "titleEn": "A bigger size", "settingDarija": "آدم كيجرب لباس في محل.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Je peux essayer ça ?", "register": "safe"}, {"speaker": "other", "name": "Sophie", "fr": "Oui, là-bas, à gauche.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "C'est trop petit pour moi. Vous avez plus grand ?", "register": "safe"}, {"speaker": "other", "name": "Sophie", "fr": "Oui, voilà, essayez celui-ci.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Parfait, je le prends, merci.", "register": "safe"}]},
  {"id": "shops-money-dialogue-3", "category": "shops-money", "titleDarija": "صف طويل", "titleEn": "A long line", "settingDarija": "آدم ونادية عند صندوق الأداء.", "lines": [{"speaker": "other", "name": "Nadia", "fr": "Y'a la queue, regarde.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "C'est à qui, là ?", "register": "safe"}, {"speaker": "other", "name": "Nadia", "fr": "Après la dame, c'est à nous.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "D'accord, je paie par carte.", "register": "safe"}]},
  {"id": "work-dialogue-1", "category": "work", "titleDarija": "أول نهار في المطبخ", "titleEn": "First day in the kitchen", "settingDarija": "آدم في أول نهار ديالو في مطبخ.", "lines": [{"speaker": "user", "name": "Adam", "fr": "C'est mon premier jour, enchanté.", "register": "safe"}, {"speaker": "other", "name": "Karim", "fr": "Bienvenue ! Les assiettes, c'est là-bas.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Vous pouvez me montrer une fois ? Je vais vite apprendre.", "register": "safe", "noteDarija": "طلب الشرح بهدوء كيبين الجدية والاحترام."}, {"speaker": "other", "name": "Karim", "fr": "Bien sûr, regarde, comme ça.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Merci, je fais la vaisselle.", "register": "safe"}]},
  {"id": "work-dialogue-2", "category": "work", "titleDarija": "صحون كثيرة", "titleEn": "Many plates", "settingDarija": "الخدمة قوية في المطعم وآدم كيعاون زميلو.", "lines": [{"speaker": "other", "name": "Yassine", "fr": "La plonge déborde !", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "J'arrive, donne-moi un coup de main.", "register": "street", "noteDarija": "طلب المساعدة بين الزملاء بصيغة خفيفة."}, {"speaker": "other", "name": "Yassine", "fr": "Attention, c'est chaud ! Derrière !", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Pardon, je passe. Y'a plus de verres ?", "register": "safe"}, {"speaker": "other", "name": "Yassine", "fr": "Je vais chercher ça, deux minutes.", "register": "safe"}]},
  {"id": "work-dialogue-3", "category": "work", "titleDarija": "توصيل طلبية", "titleEn": "Delivering an order", "settingDarija": "آدم كيوصل طلبية وكيعيط للزبونة.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Bonjour, je suis devant, là.", "register": "safe"}, {"speaker": "other", "name": "Mme Leroy", "fr": "Je descends, deux minutes.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "D'accord, je vous attends.", "register": "safe"}, {"speaker": "other", "name": "Mme Leroy", "fr": "Merci, c'est lourd, ce colis ?", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Ça va, bonne journée !", "register": "safe"}]},
  {"id": "phone-messages-dialogue-1", "category": "phone-messages", "titleDarija": "رسالة سريعة", "titleEn": "A quick message", "settingDarija": "آدم كيصيفط رسالة لكريم حيت معطل.", "lines": [{"speaker": "user", "name": "Adam", "fr": "tkt, j'arrive dans dix minutes", "register": "street", "noteDarija": "في الرسائل مع الصحاب غير، وماشي مع المسؤول."}, {"speaker": "other", "name": "Karim", "fr": "ok, je t'attends devant", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "merci, à+", "register": "street"}, {"speaker": "other", "name": "Karim", "fr": "à toute !", "register": "street"}]},
  {"id": "phone-messages-dialogue-2", "category": "phone-messages", "titleDarija": "مكالمة كتقطع", "titleEn": "A cutting call", "settingDarija": "آدم كيهضر مع لينا والصوت كيقطع.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Allô ? Ça coupe, je t'entends pas.", "register": "safe"}, {"speaker": "other", "name": "Lina", "fr": "Tu peux répéter ?", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "J'ai plus de batterie, je te rappelle tout à l'heure.", "register": "safe"}, {"speaker": "other", "name": "Lina", "fr": "D'accord, envoie-moi un message.", "register": "safe"}]},
  {"id": "phone-messages-dialogue-3", "category": "phone-messages", "titleDarija": "عنوان في رسالة", "titleEn": "Address in a message", "settingDarija": "آدم كيطلب العنوان من نادية.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Envoie-moi l'adresse, s'il te plaît.", "register": "safe"}, {"speaker": "other", "name": "Nadia", "fr": "ok, je te l'envoie tt de suite", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Merci bcp !", "register": "street", "noteDarija": "اختصار في الكتابة مع الصحاب غير."}, {"speaker": "other", "name": "Nadia", "fr": "De rien, à demain.", "register": "safe"}]},
  {"id": "slang-verlan-dialogue-1", "category": "slang-verlan", "titleDarija": "كلمة غريبة", "titleEn": "A strange word", "settingDarija": "ياسين كيقول كلمة مقلوبة وآدم كيسول على معناها.", "lines": [{"speaker": "other", "name": "Yassine", "fr": "C'est chelou, il répond pas.", "register": "understand"}, {"speaker": "user", "name": "Adam", "fr": "Chelou, ça veut dire bizarre ?", "register": "safe", "noteDarija": "آدم كيسول على المعنى بلا ما يستعمل الكلمة على واحد."}, {"speaker": "other", "name": "Yassine", "fr": "Oui, exactement.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "D'accord, je comprends.", "register": "safe"}]},
  {"id": "slang-verlan-dialogue-2", "category": "slang-verlan", "titleDarija": "حفلة السبت", "titleEn": "Saturday party", "settingDarija": "لينا كتعرض على آدم لحفلة.", "lines": [{"speaker": "other", "name": "Lina", "fr": "Y'a une teuf samedi soir, tu viens ?", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Carrément ! C'est où ?", "register": "street"}, {"speaker": "other", "name": "Lina", "fr": "Chez Sophie, à vingt heures.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Super, je kiffe ça.", "register": "street"}]},
  {"id": "slang-verlan-dialogue-3", "category": "slang-verlan", "titleDarija": "خدمة جديدة", "titleEn": "A new job", "settingDarija": "كريم كيخبر آدم بخدمة جديدة.", "lines": [{"speaker": "other", "name": "Karim", "fr": "J'ai trouvé un boulot !", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Ouf ! Bravo, bien joué !", "register": "street"}, {"speaker": "other", "name": "Karim", "fr": "Je bosse demain matin.", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "Bon courage, sahbi.", "register": "street", "noteDarija": "كلمة محبة بين صحاب قراب."}, {"speaker": "other", "name": "Karim", "fr": "Merci !", "register": "safe"}]},
  {"id": "arabic-youth-dialogue-1", "category": "arabic-youth", "titleDarija": "تحية بين الصحاب", "titleEn": "A greeting between friends", "settingDarija": "ياسين كيسلم على آدم في الحومة.", "lines": [{"speaker": "other", "name": "Yassine", "fr": "Wesh ! Ça va, toi ?", "register": "understand"}, {"speaker": "user", "name": "Adam", "fr": "Salam, ça va bien, merci. Et toi ?", "register": "street", "noteDarija": "آدم كيجاوب بتحية كيعرفها وكيحترمها."}, {"speaker": "other", "name": "Yassine", "fr": "Hamdoulillah, tout va bien.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Yallah, on prend un café ?", "register": "street"}]},
  {"id": "arabic-youth-dialogue-2", "category": "arabic-youth", "titleDarija": "تهنئة بالخدمة", "titleEn": "Congratulating on a job", "settingDarija": "نادية نجحات في مقابلة الخدمة وآدم كيهنئها.", "lines": [{"speaker": "user", "name": "Adam", "fr": "Mabrouk pour ton travail !", "register": "safe"}, {"speaker": "other", "name": "Nadia", "fr": "Merci ! Inchallah, ça va bien se passer.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Mashallah, tu as bien travaillé.", "register": "safe", "noteDarija": "كلمة مباركة واحترام لنجاح الآخر."}, {"speaker": "other", "name": "Nadia", "fr": "Bsahtek le café, je t'invite.", "register": "safe"}]},
  {"id": "arabic-youth-dialogue-3", "category": "arabic-youth", "titleDarija": "كلمة في الأغنية", "titleEn": "A word in a song", "settingDarija": "آدم وصوفي كيسمعو أغنية وفيها كلمة من العربية.", "lines": [{"speaker": "other", "name": "Sophie", "fr": "Il dit quoi, là, dans la chanson ?", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Il dit sahbi, ça veut dire mon ami.", "register": "safe", "noteDarija": "آدم كيشرح الأصل باحترام وبلا سخرية."}, {"speaker": "other", "name": "Sophie", "fr": "C'est beau, merci.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Avec plaisir.", "register": "safe"}]},
  {"id": "conflict-dialogue-1", "category": "conflict", "titleDarija": "دفع في الزحام", "titleEn": "A push in the crowd", "settingDarija": "واحد دفع آدم في المحطة وآدم كيجاوب بهدوء.", "lines": [{"speaker": "other", "name": "Karim", "fr": "Attention, pardon !", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Tu m'as bousculé, là. Fais attention, pardon.", "register": "street", "noteDarija": "جواب حازم وهادئ بلا صراخ ولا إهانة."}, {"speaker": "other", "name": "Karim", "fr": "Désolé, vraiment, c'est ma faute.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "C'est pas grave, bonne journée.", "register": "safe"}]},
  {"id": "conflict-dialogue-2", "category": "conflict", "titleDarija": "سوء فهم مع زميل", "titleEn": "A misunderstanding with a colleague", "settingDarija": "آدم وزميلو مختلفين على تقسيم الخدمة.", "lines": [{"speaker": "other", "name": "Yassine", "fr": "Tu ranges jamais, toi !", "register": "street"}, {"speaker": "user", "name": "Adam", "fr": "On parle calmement, d'accord ? Écoute-moi, s'il te plaît.", "register": "safe", "noteDarija": "آدم كيطلب الهدوء قبل ما يشرح موقفو."}, {"speaker": "other", "name": "Yassine", "fr": "D'accord, je t'écoute.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Je comprends, mais c'est pas ma faute aujourd'hui.", "register": "safe"}, {"speaker": "other", "name": "Yassine", "fr": "Pardon, on laisse tomber.", "register": "safe"}]},
  {"id": "conflict-dialogue-3", "category": "conflict", "titleDarija": "الخروج بسلام", "titleEn": "Leaving in peace", "settingDarija": "واحد معصب في الزنقة وآدم كيختار يبعد.", "lines": [{"speaker": "other", "name": "Karim", "fr": "Tu me saoules, dégage !", "register": "understand"}, {"speaker": "user", "name": "Adam", "fr": "Je veux pas de problème. Bonne journée, je pars.", "register": "safe", "noteDarija": "آدم ما كيردش الإهانة وكيخرج من المشكل بسلام."}, {"speaker": "other", "name": "Lina", "fr": "Tu as bien fait, viens, on y va.", "register": "safe"}, {"speaker": "user", "name": "Adam", "fr": "Oui, c'est mieux comme ça.", "register": "safe"}]},
];
export interface StreetStoryScene { speaker: string; text: string; registerNoteDarija?: string }
export interface StreetStory { id: string; titleDarija: string; titleEn: string; placeDarija: string; scenes: StreetStoryScene[]; choice: { questionDarija: string; options: { textDarija: string; replyFr: string; consequenceDarija: string }[] }; cliffhangerDarija: string; keyPhrases: string[] }
export const streetStories: StreetStory[] = [
  {
    "id": "street-story-1",
    "titleDarija": "أول نهار في المطبخ",
    "titleEn": "First day in the kitchen",
    "placeDarija": "مطبخ مطعم صغير في باريس",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Adam arrive tôt. C'est son premier jour de travail."
      },
      {
        "speaker": "Adam",
        "text": "Bonjour, c'est mon premier jour, enchanté.",
        "registerNoteDarija": "صيغة آمنة مع المسؤول والزملاء الجداد."
      },
      {
        "speaker": "Karim",
        "text": "Bienvenue ! Tu fais la vaisselle avec moi."
      },
      {
        "speaker": "Adam",
        "text": "Vous pouvez me montrer une fois ? Je vais vite apprendre.",
        "registerNoteDarija": "طلب الشرح بهدوء كيبين الجدية."
      },
      {
        "speaker": "الراوي",
        "text": "Le service commence. Les assiettes arrivent vite."
      },
      {
        "speaker": "Karim",
        "text": "La plonge déborde, aide-moi !",
        "registerNoteDarija": "هاد الكلام بين الزملاء في وقت الخدمة، ماشي مع المسؤول."
      },
      {
        "speaker": "Adam",
        "text": "J'arrive ! Attention, c'est chaud !"
      },
      {
        "speaker": "Karim",
        "text": "Derrière, attention !"
      },
      {
        "speaker": "Adam",
        "text": "Pardon, je passe. Y'a plus de verres ?"
      },
      {
        "speaker": "الراوي",
        "text": "À la fin, Karim sourit. Adam a bien travaillé."
      }
    ],
    "choice": {
      "questionDarija": "شنو يقول آدم للمسؤول في آخر النهار؟",
      "options": [
        {
          "textDarija": "يشكرو ويسول على وقت غدا",
          "replyFr": "Merci pour aujourd'hui. Je commence à quelle heure demain ?",
          "consequenceDarija": "المسؤول كيبتسم وكيعطيه الوقت بوضوح."
        },
        {
          "textDarija": "يهضر معاه بحال صاحب قريب",
          "replyFr": "Merci sahbi, à plus !",
          "consequenceDarija": "المسؤول كيستغرب، حيت هاد الكلام ديال الصحاب ماشي ديال الخدمة."
        }
      ]
    },
    "cliffhangerDarija": "في الليل، آدم كيوصلو خبر على خدمة أخرى، وخاصو يختار بين جوج ديال الطرق.",
    "keyPhrases": [
      "C'est mon premier jour",
      "Vous pouvez me montrer une fois ?",
      "La plonge déborde",
      "Attention, c'est chaud !"
    ]
  },
  {
    "id": "street-story-2",
    "titleDarija": "تالف في المحطة",
    "titleEn": "Lost at the station",
    "placeDarija": "محطة كبيرة في باريس",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Adam cherche le train. Il y a beaucoup de monde."
      },
      {
        "speaker": "Adam",
        "text": "Pardon, c'est où, le train pour la gare du Nord ?",
        "registerNoteDarija": "سؤال مهذب مع واحد غريب."
      },
      {
        "speaker": "Sophie",
        "text": "C'est à gauche, là, après les escaliers."
      },
      {
        "speaker": "Adam",
        "text": "C'est loin, là ?"
      },
      {
        "speaker": "Sophie",
        "text": "Non, c'est à cinq minutes à pied."
      },
      {
        "speaker": "الراوي",
        "text": "Adam marche vite. Le train arrive."
      },
      {
        "speaker": "Yassine",
        "text": "C'est blindé, on attend le prochain ?",
        "registerNoteDarija": "كلمة الزحام مع الصحاب غير."
      },
      {
        "speaker": "Adam",
        "text": "Je suis à la bourre, mais d'accord."
      },
      {
        "speaker": "Yassine",
        "text": "T'inquiète, y'a un train dans cinq minutes."
      },
      {
        "speaker": "الراوي",
        "text": "Le deuxième train est calme. Adam respire enfin."
      }
    ],
    "choice": {
      "questionDarija": "واحد غريب دفع آدم في الزحام، شنو يدير؟",
      "options": [
        {
          "textDarija": "يجاوب بهدوء ويكمل طريقو",
          "replyFr": "Fais attention, pardon. Bonne journée.",
          "consequenceDarija": "الغريب كيعتذر وكلشي كيبقى هادئ."
        },
        {
          "textDarija": "يصرخ عليه بكلام قاصح",
          "replyFr": "Casse-toi !",
          "consequenceDarija": "المشكل كيكبر والناس كيتجمعو، وهادا خطر عليه."
        }
      ]
    },
    "cliffhangerDarija": "في القطار، آدم كيلقى ورقة مهمة نسيها واحد، وكيقرر يرجعها ليه.",
    "keyPhrases": [
      "Pardon, c'est où",
      "C'est à cinq minutes à pied",
      "C'est blindé",
      "Je suis à la bourre"
    ]
  },
  {
    "id": "street-story-3",
    "titleDarija": "سوق السبت",
    "titleEn": "Saturday market",
    "placeDarija": "سوق شعبي في حي قريب",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Samedi matin, Adam va au marché avec Lina."
      },
      {
        "speaker": "Adam",
        "text": "C'est combien, les tomates ?"
      },
      {
        "speaker": "Mme Leroy",
        "text": "Trois euros le kilo, monsieur."
      },
      {
        "speaker": "Adam",
        "text": "Vous pouvez faire un prix ? Je prends deux kilos.",
        "registerNoteDarija": "طلب التخفيض بابتسامة وبلا إلحاح."
      },
      {
        "speaker": "Mme Leroy",
        "text": "D'accord, cinq euros les deux kilos."
      },
      {
        "speaker": "Lina",
        "text": "C'est top ! Et le pain, il est frais ?"
      },
      {
        "speaker": "Adam",
        "text": "Un pain, merci. En espèces, voilà."
      },
      {
        "speaker": "الراوي",
        "text": "Lina regarde les fleurs. Adam sourit."
      },
      {
        "speaker": "Lina",
        "text": "Je suis fauchée ce mois-ci, dommage.",
        "registerNoteDarija": "كلمة قلة الفلوس مع الصحاب وبضحكة."
      },
      {
        "speaker": "Adam",
        "text": "T'inquiète, je t'offre un café."
      }
    ],
    "choice": {
      "questionDarija": "البائعة غلطات في الصرف، شنو يقول آدم؟",
      "options": [
        {
          "textDarija": "يشرح بهدوء ويوري الورقة",
          "replyFr": "Pardon, je crois qu'il manque un euro. Voilà le ticket.",
          "consequenceDarija": "البائعة كتشكرو وكتصلح الغلط بابتسامة."
        },
        {
          "textDarija": "يتهمها بالسرقة بصوت عالي",
          "replyFr": "Vous volez les gens !",
          "consequenceDarija": "الجو كيتوتر والثقة كتضيع بلا سبب."
        }
      ]
    },
    "cliffhangerDarija": "في طريق الرجوع، لينا كتخبر آدم بخبر على سكن جديد قريب من الخدمة.",
    "keyPhrases": [
      "C'est combien ?",
      "Vous pouvez faire un prix ?",
      "En espèces, voilà",
      "Je suis fauchée"
    ]
  },
  {
    "id": "street-story-4",
    "titleDarija": "رسائل في الليل",
    "titleEn": "Messages at night",
    "placeDarija": "دار آدم في الليل",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Le soir, Adam est posé chez lui. Son téléphone sonne."
      },
      {
        "speaker": "Karim",
        "text": "Wesh ! Tu fais quoi ?",
        "registerNoteDarija": "تحية شبابية بين صحاب قراب، ماشي مع المسؤول."
      },
      {
        "speaker": "Adam",
        "text": "Chui chez moi, je me repose.",
        "registerNoteDarija": "اختصار في الرسائل مع الصحاب غير."
      },
      {
        "speaker": "Karim",
        "text": "On se capte demain ?"
      },
      {
        "speaker": "Adam",
        "text": "Carrément. T'es libre à midi ?"
      },
      {
        "speaker": "Karim",
        "text": "jsp, je te réponds après le travail."
      },
      {
        "speaker": "Adam",
        "text": "tkt, envoie-moi un message quand tu sais."
      },
      {
        "speaker": "الراوي",
        "text": "Adam sourit. Il comprend les messages de ses amis."
      },
      {
        "speaker": "Karim",
        "text": "ok, à+ sahbi"
      },
      {
        "speaker": "Adam",
        "text": "À demain, repose-toi bien."
      }
    ],
    "choice": {
      "questionDarija": "المسؤول صيفط رسالة لآدم، كيفاش يجاوب؟",
      "options": [
        {
          "textDarija": "بصيغة كاملة ومهذبة",
          "replyFr": "Bonjour, merci pour votre message. Je commence à huit heures demain.",
          "consequenceDarija": "المسؤول كيحترم الجواب الواضح والمهذب."
        },
        {
          "textDarija": "باختصارات الصحاب",
          "replyFr": "ok tkt à+",
          "consequenceDarija": "المسؤول يقدر يفهمها قلة احترام في الخدمة."
        }
      ]
    },
    "cliffhangerDarija": "في الصباح، آدم كيلقى رسالة من مسؤول التوظيف على مقابلة جديدة.",
    "keyPhrases": [
      "Chui chez moi",
      "On se capte demain ?",
      "tkt",
      "Envoie-moi un message"
    ]
  },
  {
    "id": "street-story-5",
    "titleDarija": "فندق في الليل",
    "titleEn": "Hotel at night",
    "placeDarija": "فندق صغير في وسط المدينة",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Adam travaille la nuit dans un hôtel calme."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Bonsoir, la chambre cinq est prête ?"
      },
      {
        "speaker": "Adam",
        "text": "Oui, la chambre est prête, là. Faut changer les draps de la chambre six.",
        "registerNoteDarija": "كلام واضح ومهذب مع المسؤولة."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Merci, le client attend en bas."
      },
      {
        "speaker": "Adam",
        "text": "J'y vais tout de suite."
      },
      {
        "speaker": "الراوي",
        "text": "Un client arrive avec une grande valise."
      },
      {
        "speaker": "Adam",
        "text": "Bonsoir, je vous aide ? C'est lourd, ce colis ?"
      },
      {
        "speaker": "Mme Leroy",
        "text": "Merci Adam, bon travail."
      },
      {
        "speaker": "Adam",
        "text": "De rien, c'est normal."
      },
      {
        "speaker": "الراوي",
        "text": "La nuit est longue, mais Adam reste calme et poli."
      }
    ],
    "choice": {
      "questionDarija": "زميل كيطلب مساعدة آدم في حمل ثقيل، شنو يقول؟",
      "options": [
        {
          "textDarija": "يعاونو ويطلب منو يعاونو حتى هو من بعد",
          "replyFr": "Je t'aide, donne-moi un coup de main aussi.",
          "consequenceDarija": "الخدمة كتسالي بسرعة والثقة كتكبر بين الزملاء."
        },
        {
          "textDarija": "يرفض بلا شرح ويمشي",
          "replyFr": "Non, débrouille-toi.",
          "consequenceDarija": "الزميل كيحس بالوحدة والجو في الخدمة كيولي ثقيل."
        }
      ]
    },
    "cliffhangerDarija": "قبل الفجر، زبونة كتطلب مساعدة غريبة، وآدم خاصو يقرر بسرعة.",
    "keyPhrases": [
      "La chambre est prête",
      "Faut changer les draps",
      "Le client attend en bas",
      "Donne-moi un coup de main"
    ]
  },
  {
    "id": "street-story-6",
    "titleDarija": "قهوة مع الصحاب",
    "titleEn": "Coffee with friends",
    "placeDarija": "قهوة صغيرة حدا النهر",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Adam retrouve Lina, Karim et Sophie après le travail."
      },
      {
        "speaker": "Sophie",
        "text": "Un café, ça te dit, Adam ?"
      },
      {
        "speaker": "Adam",
        "text": "Carrément, merci. Je suis crevé.",
        "registerNoteDarija": "كلمة العياء مع الصحاب غير."
      },
      {
        "speaker": "Karim",
        "text": "Raconte, ton premier jour ?"
      },
      {
        "speaker": "Adam",
        "text": "C'était ouf, mais j'ai vite appris."
      },
      {
        "speaker": "Lina",
        "text": "Bravo, bien joué ! Mabrouk pour ton travail.",
        "registerNoteDarija": "تهنئة دافئة فيها احترام لأصل الكلمة."
      },
      {
        "speaker": "Adam",
        "text": "Merci, t'es au top."
      },
      {
        "speaker": "Sophie",
        "text": "On se fait un truc à manger ce soir ?"
      },
      {
        "speaker": "Adam",
        "text": "Yallah, on y va !",
        "registerNoteDarija": "كلمة تحرك بين الصحاب بمحبة."
      },
      {
        "speaker": "الراوي",
        "text": "Ils rient ensemble. Paris semble plus douce ce soir."
      }
    ],
    "choice": {
      "questionDarija": "صوفي سولات آدم على معنى كلمة من العربية، شنو يدير؟",
      "options": [
        {
          "textDarija": "يشرح الأصل باحترام وفرح",
          "replyFr": "Sahbi veut dire mon ami, c'est un mot d'affection.",
          "consequenceDarija": "صوفي كتفرح بالشرح وكتحترم الكلمة أكثر."
        },
        {
          "textDarija": "يضحك عليها ويسكت",
          "replyFr": "C'est rien, oublie.",
          "consequenceDarija": "صوفي كتحس بلي سؤالها ما كانش مرحب بيه."
        }
      ]
    },
    "cliffhangerDarija": "في آخر السهرة، كريم كيعلن خبر غادي يبدل خطط المجموعة كاملة.",
    "keyPhrases": [
      "Je suis crevé",
      "C'était ouf",
      "Mabrouk pour ton travail",
      "Yallah, on y va !"
    ]
  },
  {
    "id": "street-story-7",
    "titleDarija": "توصيل في الشتا",
    "titleEn": "Delivery in the rain",
    "placeDarija": "زنقة ضيقة والشتا كتصب",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Il pleut trop. Adam livre un colis dans une petite rue."
      },
      {
        "speaker": "Adam",
        "text": "Bonjour, je suis devant, là."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Je descends, deux minutes."
      },
      {
        "speaker": "Adam",
        "text": "D'accord, je vous attends. Attention, ça glisse !"
      },
      {
        "speaker": "الراوي",
        "text": "La dame descend lentement avec un parapluie."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Merci, vous êtes gentil."
      },
      {
        "speaker": "Adam",
        "text": "De rien, bonne journée, prenez soin de vous.",
        "registerNoteDarija": "وداع دافئ ومهذب مع زبونة."
      },
      {
        "speaker": "الراوي",
        "text": "Le téléphone d'Adam sonne. Une autre adresse arrive."
      },
      {
        "speaker": "Adam",
        "text": "L'adresse est pas bonne ? Je vérifie."
      },
      {
        "speaker": "الراوي",
        "text": "Adam respire et cherche la bonne rue calmement."
      }
    ],
    "choice": {
      "questionDarija": "الزبون ما كيجاوبش عند الباب، شنو يدير آدم؟",
      "options": [
        {
          "textDarija": "يعيط بهدوء ويعلم المسؤول",
          "replyFr": "Le client répond pas. J'attends cinq minutes, d'accord ?",
          "consequenceDarija": "المسؤول كيعطيه تعليمات واضحة بلا توتر."
        },
        {
          "textDarija": "يخلي الصندوق في الزنقة ويمشي",
          "replyFr": "Je laisse ça ici, tant pis.",
          "consequenceDarija": "الصندوق يقدر يضيع وآدم يتحمل المسؤولية."
        }
      ]
    },
    "cliffhangerDarija": "العنوان الجديد كيودي آدم لحي ما عمرو دخلو، والليل قرب يطيح.",
    "keyPhrases": [
      "Je suis devant, là",
      "Il pleut trop",
      "Prenez soin de vous",
      "Le client répond pas"
    ]
  },
  {
    "id": "street-story-8",
    "titleDarija": "خلاف صغير في الصف",
    "titleEn": "A small disagreement in line",
    "placeDarija": "صف قدام مخبزة في الصباح",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Adam attend son pain. Un homme passe devant lui."
      },
      {
        "speaker": "Adam",
        "text": "Pardon, c'est à moi, là. J'étais avant vous.",
        "registerNoteDarija": "حزم هادئ بلا صراخ ولا إهانة."
      },
      {
        "speaker": "Karim",
        "text": "Désolé, vraiment, je vous ai pas vu."
      },
      {
        "speaker": "Adam",
        "text": "C'est pas grave, merci."
      },
      {
        "speaker": "الراوي",
        "text": "La boulangère sourit. La queue avance calmement."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Un pain, monsieur ?"
      },
      {
        "speaker": "Adam",
        "text": "Oui, merci. Il est frais, le pain ?"
      },
      {
        "speaker": "Mme Leroy",
        "text": "Oui, il vient de sortir du four."
      },
      {
        "speaker": "Adam",
        "text": "Parfait, par carte, s'il vous plaît."
      },
      {
        "speaker": "الراوي",
        "text": "Adam sort avec son pain chaud et le sourire."
      }
    ],
    "choice": {
      "questionDarija": "واحد آخر بدا يصرخ في الصف، شنو يقول آدم؟",
      "options": [
        {
          "textDarija": "يطلب الهدوء ويبعد شوية",
          "replyFr": "Calme-toi, respire. On parle calmement, d'accord ?",
          "consequenceDarija": "الصوت كينقص والمشكل كيسالي بسلام."
        },
        {
          "textDarija": "يرد عليه بكلام قاصح",
          "replyFr": "Tais-toi, dégage !",
          "consequenceDarija": "الصراخ كيكبر والصف كامل كيتوتر."
        }
      ]
    },
    "cliffhangerDarija": "برا المخبزة، آدم كيشوف إعلان على دروس لغة مجانية في الحي.",
    "keyPhrases": [
      "C'est à moi, là",
      "C'est pas grave",
      "Il est frais, le pain ?",
      "On parle calmement, d'accord ?"
    ]
  },
  {
    "id": "street-story-9",
    "titleDarija": "مقابلة الخدمة",
    "titleEn": "The job interview",
    "placeDarija": "مكتب صغير في فندق",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Adam arrive en avance. Il respire calmement."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Bonjour, vous cherchez du travail ?"
      },
      {
        "speaker": "Adam",
        "text": "Bonjour, oui, je cherche du travail dans un hôtel.",
        "registerNoteDarija": "الصيغة الكاملة والمهذبة في مقابلة الخدمة."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Vous avez de l'expérience ?"
      },
      {
        "speaker": "Adam",
        "text": "J'ai déjà fait ce travail. Je vais vite apprendre vos machines.",
        "registerNoteDarija": "جواب صادق وواثق بلا مبالغة."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Vous pouvez travailler la nuit ?"
      },
      {
        "speaker": "Adam",
        "text": "Oui, je peux travailler de nuit et le week-end."
      },
      {
        "speaker": "الراوي",
        "text": "La dame écrit quelque chose et sourit."
      },
      {
        "speaker": "Mme Leroy",
        "text": "Très bien, on vous rappelle demain."
      },
      {
        "speaker": "Adam",
        "text": "Merci beaucoup, bonne journée."
      }
    ],
    "choice": {
      "questionDarija": "المسؤولة سولات آدم على نقطة ضعفو، شنو يجاوب؟",
      "options": [
        {
          "textDarija": "بصراحة وخطة للتعلم",
          "replyFr": "Mon français est encore simple, mais j'apprends chaque jour.",
          "consequenceDarija": "المسؤولة كتحترم الصدق والجهد اليومي."
        },
        {
          "textDarija": "باختصارات وكلام الصحاب",
          "replyFr": "Chuis crevé mais ça va, tkt.",
          "consequenceDarija": "المسؤولة كتشك في جديتو في الخدمة."
        }
      ]
    },
    "cliffhangerDarija": "في الليل، الهاتف كيرن وآدم كيشوف رقم الفندق على الشاشة.",
    "keyPhrases": [
      "Je cherche du travail",
      "J'ai déjà fait ce travail",
      "Je vais vite apprendre",
      "Je peux travailler de nuit"
    ]
  },
  {
    "id": "street-story-10",
    "titleDarija": "سهرة عند نادية",
    "titleEn": "Evening at Nadia's",
    "placeDarija": "دار نادية مع الصحاب",
    "scenes": [
      {
        "speaker": "الراوي",
        "text": "Samedi soir, Nadia invite ses amis chez elle."
      },
      {
        "speaker": "Nadia",
        "text": "Salam, bienvenue ! Entrez."
      },
      {
        "speaker": "Adam",
        "text": "Merci, ça sent trop bon. C'est quoi ?"
      },
      {
        "speaker": "Nadia",
        "text": "Un tajine au poulet, bismillah.",
        "registerNoteDarija": "كلمة قبل الماكلة باحترام وفرح."
      },
      {
        "speaker": "Karim",
        "text": "Je kiffe ça, c'est grave bien.",
        "registerNoteDarija": "كلام شبابي بين الصحاب على الماكلة."
      },
      {
        "speaker": "Lina",
        "text": "Bsahtek Nadia, quel beau travail !"
      },
      {
        "speaker": "Adam",
        "text": "C'est trop bon, merci beaucoup."
      },
      {
        "speaker": "Sophie",
        "text": "On se capte demain pour le marché ?"
      },
      {
        "speaker": "Adam",
        "text": "Carrément, à demain, reposez-vous bien."
      },
      {
        "speaker": "الراوي",
        "text": "Ils rient, ils mangent, et la soirée finit en douceur."
      }
    ],
    "choice": {
      "questionDarija": "واحد قال كلمة جارحة على أصل واحد آخر، شنو يدير آدم؟",
      "options": [
        {
          "textDarija": "يوقف الكلام بهدوء واحترام",
          "replyFr": "On parle avec respect, d'accord ? On est entre amis.",
          "consequenceDarija": "الجو كيهدا والاحترام كيرجع للسهرة."
        },
        {
          "textDarija": "يضحك معاه باش ما يزعج حتى واحد",
          "replyFr": "Mdr, c'est vrai !",
          "consequenceDarija": "الكلمة الجارحة كتكبر والثقة كتنقص بين الصحاب."
        }
      ]
    },
    "cliffhangerDarija": "قبل ما يمشيو، نادية كتقترح رحلة جماعية غادي تجمعهم كاملين.",
    "keyPhrases": [
      "C'est trop bon",
      "Je kiffe ça",
      "Bsahtek",
      "On se capte demain"
    ]
  },
];
