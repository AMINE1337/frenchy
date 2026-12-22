# Frenchy 🦊 Français A1–B2

App dyal ta3lim lfrançais **A1–B2** l lmagharba, b tari9a fun bhal jeu.
**🎚️ Level switcher:** click the **A1 ▾** badge (header, home or Taqaddom)
to switch A1/A2/B1/B2 freely — vocabulary, grammar, verb tenses
(conditionnel at B1, subjonctif at B2), stories, oral, reading, Scroll,
games, SRS difficulty and XP all adapt. B1/B2 are focused real-life
packs, not a full DELF course:
categories m9adin mzyan, vocabulaire kamel, w mohadatat tafa3oliya
t9der tdwi biha f lhayat lyawmiya.

A fun, game-like French **A1** learning app for Moroccans: well-organized
categories, a full everyday vocabulary, and interactive conversations you
can actually speak with. Help languages: **Darija in Arabic script (الدارجة بالحروف العربية)** and
**English**, and **🇫🇷 Français facile** — French explained using simple
French (simple-French definitions for all 1,445 words, simple explanations for grammar,
oral French, pronunciation, dialogues, stories and the Methods Lab).

**No audio by design.** There is no AI speaker and no microphone: since we
can't ship real native-speaker recordings, the app focuses on reading,
writing, vocabulary and conversation patterns instead of fake voices.

**Account & cloud sync (optional Firebase).** Sign in with Google or
email/password (اكتشف → أدوات → تقدمي والإعدادات → الحساب) and progress
(XP, SRS, قاموسي, streak, soul…) syncs via Firestore across devices with a
never-lose merge, realtime updates and offline queueing. Without the
`NEXT_PUBLIC_FIREBASE_*` env vars the app stays fully local/offline and
nothing leaves the device. Activation steps: **SETUP-FIREBASE.md**
(rules in `firestore.rules`, template in `.env.example`).
  New users get a calm نونو onboarding (goal → level → métier → Google
  login, skippable); existing users are never forced through it.
  **Admin dashboard** (اكتشف → أدوات → إدارة, admin email only):
  users list/stats/search/sort, per-user detail, set level, reset
  progress, disable/enable flag, delete app data, CSV export. Requires
  publishing the admin `firestore.rules` (see SETUP-FIREBASE.md §7);
  Auth accounts themselves can only be deleted in Firebase Console.

## Also inside

- **Soul (الروح)** — نونو the fox companion (animated SVG moods: idle /
  happy / proud / sleepy / thinking / celebrating) greets you with memory
  (time of day, yesterday's XP, due reviews, the word you keep missing),
  reacts gently to answers («قريبة!») in review/speaking/entretien and
  celebrates finishes. Daily ritual: قهوة الصباح (morning review) +
  مهمة اليوم الحقيقية (36 rotating real-life street missions, +XP) +
  streak plant that grows and only wilts when missed. الطريق is now your
  Paris: 8 illustrated districts (الحي، السوق، المحطة، المطعم، الوكالة،
  البنك، الجامعة، باريس كاملة) unlocking with unit progress, unlock
  scenes, returning characters (Lina/Karim/Mme Leroy/Sophie/Yassine/Nadia)
  with relationship warmth, story choices remembered as callbacks, and
  identity titles (أول مكالمة → جاهز للentretien → باريسي جديد).
  Micro-interactions everywhere (spring press + shadow, XP float, word
  flies to قاموسي, gentle shake, stagger/view transitions, snap swipe),
  guarded haptics, reduced-motion respected, still no audio.

- **Décrocher un entretien** — dialogue training Moi vs Recruteur, from
  « Bonjour » to a clear next step. 18 dialogues: 7 basics (agence nettoyage,
  restaurant plongeur/aide cuisine, intérim préparateur de commandes, hôtel
  nuit/lingerie, pâtisserie vendeur, livreur coursier, étudiant polyvalent)
  + 11 realistic scenarios (rappel après CV, chef direct, réception hôtel,
  supermarché caisse/rayon, entrepôt de nuit, refuser une mission poliment,
  recruteur qui appelle, entretien présentiel questions pièges, négocier les
  horaires, retard/annulation, relance après entretien), A1–A2 oral
  French with « vous », Darija (Arabic script) + approximate pronunciation.
  Modes: « Lire un exemple » (full chat, tap a line, save key sentences to
  SRS) and « M'entraîner » (rule-based recruteur, one question at a time,
  answer first, then short Darija correction + model sentence; « Aide-moi à
  répondre » reveals chunks → first words → model). Endings vary (entretien /
  CV à envoyer / rappeler) — the responsable does not always accept. Visa
  sentence is trained only with explicit profile opt-in (VLS-TS étudiant
  validé); availability/city are editable slots, never invented.

- **قاموسي (My dictionary)** — tap any word in easy stories, Scroll,
  entretien, Verb/Adjective Master or vocabulary: gloss in Darija (Arabic
  script) + English + français facile + type, then « زيد للقاموس » saves it
  to a personal dictionary (persisted, SRS-enrolled, search/filter by type,
  flashcard review). Easy-story tap coverage is test-asserted >95% of tokens
  (function words, elisions, plurals and verb forms included); unknown words
  save as honest candidates.

- **🗣️ Ana li kandwi (I am the one speaking)** — first-person scripts
  YOU speak and memorize, not stories about you: recruiter/agency call,
  full job interview (+ plongeur, housekeeping, retail, logistics,
  student/dev variants), at work, daily life (21 scripts, 223 lines, formal + oral variants, Darija/EN/français facile,
  personalization slots for your name/job/city/experience/phone, editable
  my-version). Modes: read aloud chunk by chunk, cloze, reorder, write
  from memory, roleplay, flashcards → unified SRS. Emergency phrases
  pinned on top. Entry: Histoires top card, every chapter, home Speaking.
  Includes CV-based job content (fictionalised Adam): pâtisserie comptoir,
  livreur coursier, plongeur/aide cuisine, hôtel nuit/lingerie, étudiant
  polyvalent — short appel/entretien/premier-jour scripts, honest equipment
  answers (« Au Maroc, je lavais à la main. Je ne connais pas encore votre
  machine. Montrez-moi une fois, j'apprends vite. »), a 30-second experience
  pitch, one story chapter per role and 43 job words. Gamified calm UX:
  home HUD (XP/streak/daily-goal ring), basics mini-bars, path as a
  connected game map (done/current/future nodes, unit %), reward screen
  with stars/XP/streak/next unlock and confetti-lite.
- **🗣️ Guided speaking + same-day recall** — daily session ends with an
  8–10 line Ana-script block (chunks → hide → speak-aloud timer → typed
  recall or self-grade, error patterns for missing keywords / tense /
  register, immediate retry of failed lines, SRS + mistake notebook),
  then a ~3-min recall of everything first learned today before tomorrow's
  SRS. Levels are honest: A1/A2 full course (654/364 words), B1/B2
  challenge/extension only (234/150 words, 5+5 grammar, 4+2 dialogues,
  24+12 chapter extensions, 0 B1/B2 chapters); placement (22 questions)
  can reach B2.
- **📚 T3allem lesson paths** — every vocab category has a 4-lesson path
  (Découvrir → Phrases utiles → Mini-dialogue → Test; 25 × 4 = 100
  lessons + 125 authored phrases); grammar is 62 lessons grouped in
  8 categories; oral has 10 section lessons. Lesson counts + progress
  shown on Explore/category cards.

- **🔎 Global search** — accent-tolerant search over words, phrases,
  lessons, dialogues, stories and theories, from the header.
- **📱 Mobile-first responsive** — compact header with 3-way help-language
  toggle, safe-area bottom nav, no horizontal scrolling at 320–768px,
  16px form fields (no iOS zoom), reduced-motion support, focus rings.
- **PWA** — installable, offline shell, "new version — reload" toast;
  printable phrasebook.
- **🇲🇦🇫🇷 Français f Darija dyalek** — 283 French loanwords Moroccans
  already say daily (tomobil, biro, lconji, roubini…) + 80 Darija-ized
  verbs (nparki, ntelefoni…) + 14 Darija⇄French dialogues with tap-a-word
  + "Ch7al kat3raf deja?" quiz; mastered items feed the SRS queue.
  Darija forms vary by region — authored, not native-reviewed.
- **📱 Scroll — t3allem w nta kat scrolli** — TikTok/Reels-style full-screen
  vertical snap-scroll feed (home card), one card per screen, swipe / arrow
  keys / tap-next, filters (Kolchi, 📖 Histoires, 🗣️ Ana kandwi, Verbes,
  Adjectifs, Conversations, Oral, Lecture, Kalemat), daily goal ring
  (20 cards), session summary every 20 cards, infinite reshuffle without
  immediate repeats, window-rendered and lazy-loaded. Interleaved card
  types (never 2 of a kind in a row): verb trio (je → flip tu/on),
  adjective accord choice, conversation reply choice, oral
  written→spoken reveal, word flip, reading decode reveal, story/Lina
  mini-scene, Darija loanword, micro-quiz every 5 cards with streak
  flame, and **🗣️ Ana kandwi cards ~1 in 6** (NPC prompt from the
  21 speaking scripts → your answer: choices with wrong-register/
  wrong-tense distractors or typed recall, model formal + oral reveal,
  personalization slots, script mastery + SRS + mistake notebook;
  weak/due scripts weighted). Double-tap ❤️, ⭐ save, share/copy;
  liked/saved/favorite/weak/SRS-due items resurface. Seen +1 XP,
  correct +5 XP, results update the existing SRS, mistakes go to the
  notebook.
  **📖 Histoires — fun story reading** (`?go=scroll&mode=story`,
  📖 Histoires chip, Histoires entry card): stories to READ without
  getting bored — an infinite swipe stream generated from the existing
  41 chapters + 12 stories. Each scene is only 2–3 big sentences
  (A1 shorter), formats rotate (narration, 💬 chat bubbles, 📞 call,
  ✉️ message, 📍 sign, 🤔 light decision → consequence, 🔑 key phrase,
  😱 cliffhanger), tap any word for Darija/EN/FR-facile gloss, subtle
  tense colors, formal↔oral toggle on dialogue. Swipe is NEVER gated:
  choices are optional and only branch the next scene. A story ends →
  small stars toast → the next story auto-starts (profile path first,
  then other seasons, then Saison 1; no repeat until all 53 loop with
  variations). Resume at the exact scene; weak SRS phrases resurface
  as echo scenes; phrase scenes save to SRS; header shows scenes/stories
  read today + streak; completion syncs Seasons/story progress.
- **🔔 Notifications bach t7fad** — settings in Taqaddom (Progress): topics
  (conversations, verbes, adjectifs, oral, lecture), 1/2/3 per day,
  morning/afternoon/evening presets + custom times, quiet hours, test
  button, next-notification time, recent log. Each notification is one
  memorization question (e.g. "🏃 Demain, je ___ au marché (aller)"),
  tapping opens a deep link (`?go=verbs|adjectives|dialogues|scroll|…`).
  SRS-due/weak items and Top-30 day verbs come first; evening streak-risk
  reminder only if the daily goal is not done; never more than the chosen
  number per day, never the same item twice in a day. **No server push:
  there is no backend and no push subscription is stored — everything is
  generated on this device.** Honest tiers: (1) app open/background tab —
  in-app timers at the chosen times; (2) installed PWA on Chrome/Android —
  service-worker notifications + Periodic Background Sync if granted, but
  the browser chooses the real wake-up interval (often 12h+), so times are
  approximate; (3) iOS — installed PWA + permission only, no periodic
  sync, reminders arrive on open/background. The settings card shows the
  note for your platform.

## Try it

Live on Vercel: https://frenchy.vercel.app
(every push to `main` redeploys automatically)

## What's inside

- **🗺️ Learning path** — 25 category units in a sensible order, each with
  stars and progress, plus free browsing of all categories. A placement
  test can unlock the path up to your level.
- **📚 Vocabulary** — **1,445 unique words** (852 core + A2/B1/B2 level packs + 43 CV job words) across 25 categories
  (salutations, routine, nombres, calendrier, famille, émotions,
  nourriture, restaurant, maison, technologie, ville, urgence, transport,
  shopping, quantités, vêtements, corps & santé, travail, professions,
  météo, loisirs, animaux, verbes, mots utiles…). Every word has its
  article (le/la/les), Darija and English meanings, and a natural example
  sentence. Star favorites ⭐ and see your weak words in Progress.
- **💬 Conversations** — 22 interactive dialogues (au café, boulangerie,
  médecin, gare, appel téléphonique, entretien d'embauche, coiffeur,
  location d'appartement, urgence, pharmacie, banque/virement bloqué,
  association d'aide alimentaire Linkee/COP1, perte de papiers…) with
  branching choices and free-write turns where you type your own sentence.
  A searchable **phrasebook** collects 195 ready-made chunks + dialogue
  key phrases.
- **🎬 Histoires — saisons real-life** — personalization first (path:
  restaurant, hôtel, retail, logistique, étudiant/tech, recherche
  d'emploi, vie quotidienne; level A1–B2; goals), then **6 connected
  seasons, 41 chapters (6 each + 5 CV-role chapters)** (🔍 emploi: CV → appel
  recruteur/intérim → entretien → CDI/CDD/intérim, brut/net → documents
  RIB/carte vitale → premier jour; 🍽️ restaurant plongeur → rush →
  casse/excuses → fermeture; 🏨 hôtel housekeeping → linge → client →
  contrôle → objet perdu; 🛍️ retail boulangerie → paiement →
  réclamation/remboursement → stock → collègue absent; 📦 logistique
  commandes → inventaire → scanner/colis → client absent → retard →
  sécurité; 🎓 étudiant/tech + vie quotidienne: université → projet dev
  → bug/réunion → logement → banque/RER/associations Linkee-COP1 →
  amis/humour). Recurring characters: Lina, recruteuse Nadia, chef
  Karim, Mme Leroy, manager Sophie, collègue Yassine. Every chapter:
  decisions with consequences, typed roleplay (keyword/structure checker
  + model formal/oral + correction), **4 tenses highlighted** (présent
  🟢, passé composé 🟠, futur 🔵, imparfait 🟣) + tense-spotter,
  **tap ANY word** → English + Darija + français facile + part of speech
  (verb infinitive/tense, adjective masc/fem, noun article/gender) with
  decoder fallback for unknown words, formal ↔ oral dialogue toggle with
  register notes, **text shadowing** (chunked reveal, read aloud
  yourself — honestly labelled: no native audio model), vocab
  flashcards/SRS, grammar-in-context, 4 comprehension questions, 6 key
  phrases. Content is A1–A2 core with a B1/B2 extension line + challenge
  question per chapter — **not a full B1/B2 course**. The original **12
  stories remain as Saison 1** (recherche d'emploi, appel du recruteur,
  entretien, au travail, banque, Linkee/COP1, transports, logement,
  courses, amis, problèmes du quotidien, aventure avec Lina).
- **📐 Grammar & conjugation** — 28 mini-lessons (présent, passé composé,
  avoir ou être, futur simple, imparfait, verbes irréguliers, articles,
  partitif, possessifs, réfléchis, impératif, comparatif, superlatif,
  pronoms COD/COI, y/en, relatif qui/que/où, conditionnel de politesse,
  passé récent, modaux + infinitif, négation complète…) plus tables
  for **37 most-used verbs × 4 tenses** and a conjugation drill game.
- **⭐ Top 30 verbes — 4 temps** — the 30 most-used verbs (être, avoir,
  aller, faire, pouvoir… approximate everyday-frequency order) unmissable
  on Home and the default Verb Master tab: one-screen je/tu/on ×
  imparfait/passé/présent/futur table per verb (Avant / Hier / Aujourd'hui / Demain), **5 verbs a day × 6 days** plan
  with daily set, Flash Top 30 (SRS due/weak first), read-aloud chant
  (Avant / Hier / Aujourd'hui / Demain), Top-30 speed round, mastery ring X/30 and
  a printable one-page sheet.
- **🔤 Verb Master — les verbes en 4 temps** — **131 essential verbs**
  learned by pattern families (-ER, -ER changements, -IR finir/partir,
  -RE, irréguliers, réfléchis, maison d'être) with memory tricks and
  Avant / Hier / Aujourd'hui / Demain sentences (imparfait = background/habit,
  passé composé = finished, présent, futur simple). Modes: learn by family, Flash 4 temps (SRS), transform
  sentences, conversation prompts, 60-second speed challenge, weak verbs.
  Mastery tracked per verb.
- **🎨 Adjective Master** — **162 adjectives** with masc/fem/plural forms,
  placement (avant/après), opposites, 15 agreement rules (beau/bel,
  -eux→-euse, invariables…), comparatif/superlatif. Modes: accord
  flashcards, agreement quiz, placement game, opposite match, describe,
  comparatif drill. Mastery tracked per adjective.
- **🗣️ Français oral complet** — **309 entries** (contractions 46,
  fillers 28, réactions 33, accord 23, argot 53, verlan 14, expressions
  44, connecteurs 27, quantité 20, temps 21) + **195 chunks** in 21
  real-life situations (téléphone, entretien, banque, logement, RER,
  association…), each with written→oral form, register warning
  (amis/neutre/attention), example, search, filters, favorites and quiz.
- **فرنسية الشارع والعبارات (street French, big section)** — **778 phrases**
  in 10 categories (reactions, contractions, friends/jokes, street &
  transport, shops & money, work street talk for kitchen/hotel/delivery/
  warehouse, phone & texting, slang/verlan, Arabic-origin youth words,
  conflict): 320 newly authored + existing oral entries/chunks merged and
  deduped. Every phrase has a **safe** version, a **street** version and a
  register level — آمن (say anywhere) / شارع (friends) / فهم غير
  (understand only, never to a boss/stranger) — pure-Darija meaning and
  when-to-use, example, tap-any-word dictionary save, SRS enrollment and
  per-category mastery. Training: right-level game (boss/friend/stranger),
  fast typed recall with timer, **30 mini-dialogues** (read + roleplay one
  line at a time with progressive help), **10 street stories** (episodes
  with friends/colleagues, register notes, choices, cliffhangers) and a
  daily street mission. Insults are understand-only with warnings.
  **Full street plan:** 219 deep phrase lessons (real meaning, origin,
  who says it, 3 examples, Moroccan mistake; B1 irony/hinting/comebacks,
  B2 labelled challenge, dated/new slang marked), a 12-episode long
  season (20+ scenes each, choices with callbacks, speaking challenge),
  16 situation simulations with register correction, quick-reply
  challenge, register map (boss/colleague/friend/stranger/elder),
  outside missions with report-back, and a basic-to-advanced path.
  **Speaking method + book:** the section is one hub — اليوم (one
  12-minute daily session of adult tasks, level-specific pools
  (20 authored tasks each at A1/A2/B1/B2-challenge, switching level
  changes the whole session): analyse the situation, transform/fix,
  continue the dialogue, timed unseen production; specific correction
  with model + why, mistakes return through SRS tomorrow, then next week),
  الطريق (short path, finished stages hidden), اكتشف (collapsed groups:
  phrases / stories / simulations / challenges). Phrases climb production
  stages (understand → say in training → say fast unseen → use outside);
  the measure is phrases producible unseen + fast situations, not reads.
  **كتاب الحومة** is a real book: 12 long chapters of continuous prose
  and dialogue (23,275 French words, ~179 reading minutes), cover +
  contents, exact-paragraph bookmark resume, tap-any-word dictionary,
  register notes, key phrases and an end-of-chapter speaking challenge.
  Short stories/season remain secondary and now read continuous
  book-style (no scene gating), with reading progress, notes toggle
  and tap-to-save-place resume.
  **Pedagogy layer (speak like a native):** noticing (safe vs street
  side by side, contractions highlighted), 12 collocation families
  (74 chunks), pronunciation/rhythm from the decoder (respelling,
  liaisons, elisions, minimal pairs), hearing-in-head gap-fill,
  timed speed ladder with interleaved old+new review, retell/opinion
  pushed output, 16 conversation-repair phrases, one-minute fluency
  talks, 14 micro-readings (messages/signs/menus/ads), and a
  weak-point diagnosis (register/contractions/vocab/speed/
  interaction/fluency) with can-do milestones and a daily
  prescription on اليوم; deep training group in اكتشف.
  **Game world (روح):** the section opens on a Paris street scene — a
  winding road through الحومة، القهوة والسوق، المحطة، الخدمة، البنك والأوراق،
  مع الصحاب، باريس كاملة (fog on locked places, pulsing current place,
  Nounou + your name travelling with you, day/night sky, diegetic
  streak/XP/goal HUD), one quest card from Lina/Karim/Sophie with a
  dialogue bubble, reward preview and one big start button, and the
  library as buildings to enter (المكتبة، السوق، القهوة، المدرسة، ساحة التحدي،
  البريد والمهمات). Lessons are journey stops with celebration particles,
  character encouragement and a reward/unlock scene. Same Orbit theme.
- **👄 Prononciation (written)** — 10 lessons: nasal vowels, silent
  letters, liaisons, ou/u, eu, oi, ill, gn, French r, e caduc &
  enchaînement, intonation des questions — mouth tips, minimal pairs,
  quizzes and chunk-by-chunk read-aloud practice. No fake voices.
- **🔍 Décodeur universel** — type/paste **any** new French word or phrase
  (home card + top of the Reading hub) and get colored grapheme chunks,
  silent letters greyed, nasal groups underlined, syllable split with
  last-syllable stress, IPA + simple respelling, a step-by-step "why" for
  every chunk in Darija/English/Français facile, a confidence badge
  (✅ sure rule / 🟡 probable / ⭐ exception / 🤔 ambiguous with both
  readings), meaning lookup, star-to-tricky-words and decode history.
  Phrase mode adds liaison arcs (obligatory/optional/forbidden) and
  breath groups. Rule engine (`lib/decoder.ts`) with ordered grapheme
  parsing, context rules (c/g/s, denasalization, CaReFuL finals, -ent/-er
  heuristics) and a **266-word exceptions dictionary**; **802-word
  accuracy suite** in tests, all passing — rules + dictionary, honestly
  not 100% for every French word. Includes the teachable **5-step method**
  stepper (groupes → lettres muettes → syllabes → accent → groupes) and a
  "you try first" practice mode with new words.
- **📖 Apprendre à lire / Nt3allem n9ra** — a visual French decoding
  course for reading difficulty: **45 sounds & rules** in a sound map
  (vowels, nasals, semi-vowels, consonants, c/g/s rules, silent finals,
  h muet/aspiré, -ent, -er, x, w) with **110 spellings** and **440
  highlighted examples**, mouth tips and respelling aids in Darija,
  English and Français facile; **32 homophone groups** (verre/vert/vers,
  mer/mère/maire, pain/pin…), **20 minimal pairs** (dessus/dessous,
  poisson/poison, tu/tout…), **84 mots pièges** (femme, oignon,
  monsieur, plus, tous, fils…), and a **word decoder with 178 words**
  split into grapheme chunks and syllables (silent letters greyed,
  nasal groups underlined, last-syllable stress). A **12-unit reading
  path** (letters → ou/u/eu → é/è/ai/ei → o/au/eau → nasals → oi/oin/ui
  → ill/gn/ch/j → c/g/s → silent letters → liaisons → pièges/homophones
  → sentences) has 11 mixed exercises per unit (choose the sound, sort
  by sound, tap silent letters, syllable split, spelling choice,
  homophone meaning, odd-one-out). **12 read-aloud texts** with fictional characters
  in Paris (CV, RER, marché, banque, logement, association, Lina) have
  toggleable breath-group slashes, liaison ‿, silent/nasal/chunk marks,
  tap-a-word decoding, timer + words-per-minute and a comprehension
  question. Fluency games: 1-second flash word, odd-one-out sound,
  minimal pairs. Starred tricky words feed an SRS review queue and
  mistakes go to the mistake notebook. Still no audio by design: the learner
  reads aloud himself; the app guides visually.
- **🧠 Méthodes** — technique des quatre temps (40 sentences × imparfait/passé/présent/futur),
  text shadowing, daily immersion missions.
- **🧪 Labo des méthodes / مختبر الطرق** — 16 learning-science theories
  (spacing effect, retrieval practice, interleaving, dual coding, keyword
  mnemonic, Feynman, noticing, output & input i+1 hypotheses, deliberate
  practice, desirable difficulties, metacognition, Pareto 80/20, chunking,
  task-based learning, self-determination) as theory cards + playable
  modes: **true SRS** with real due dates (10 min → 1/3/7/14/30 days),
  interleaving mix across skills, 60-second retrieval sprint, personal
  emoji mnemonics with recall, Feynman teach-back (10 concepts), error hunt
  (36 one-error sentences), output diary (16 prompts, structure check —
  honestly not a teacher correction), weak-spot trainer + mistake notebook,
  confidence calibration, Pareto Top 100 words + Top 20 verbs, i+1 story
  recommender with pre-teach glossary, 15/25-min focus sessions, weekly
  study-plan generator, and skill analytics (6 skills, XP last 7 days).
  Conjugation drill also gained a typing mode (accent-tolerant).
- **🎓 DELF A1 mock** — reading + writing only (labelled honestly; no
  listening/speaking without audio), with checklist and model answer.
- **🎮 Games & progression** — flashcards (Leitner + SRS due dates), mixed
  quizzes, timed match, daily challenge, XP/levels/streak/achievements,
  daily goal,
  dark mode 🌙, and progress export/import backup codes. Stored locally
  (`localStorage`), no account. **PWA**: installable, offline app shell.
- **🦊 Renard**, the fox mascot, cheers you on in Darija or English.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm test        # vitest: quiz logic, progress/streak, data integrity
npm run build   # production build
npm run lint    # eslint
```

Stack: Next.js 15 (App Router) + TypeScript + Tailwind CSS.
Content lives in `data/` (`vocab-a/b/c/d.ts`, `dialogues.ts`, `stories.ts`,
`grammar.ts`, `verbs.ts`, `verb-master.ts`, `adjectives.ts`, `oral.ts`,
`pronunciation.ts`, `methods.ts`, `lab.ts`, `reading.ts`), game logic in `lib/`
(`evaluate.ts`, `storage.ts`, `lab.ts`, `search.ts`, `decoder.ts`, `feed.ts`, `notifications.ts`), UI in `components/`
(`Sections.tsx`, `PhraseBank.tsx`, `Scene.tsx`, `Grammar.tsx`, `Extras.tsx`,
`Lab.tsx`, `VerbMaster.tsx`, `AdjectiveMaster.tsx`, `Reading.tsx`, `UniversalDecoder.tsx`, `ScrollFeed.tsx`, `Notifications.tsx`). Tests: 317 vitest cases
(`tests/evaluate.test.ts`, `tests/lab.test.ts`, `tests/francais.test.ts`,
`tests/masters.test.ts`, `tests/reading.test.ts`, `tests/decoder.test.ts`,
`tests/top30.test.ts`, `tests/feed-notifications.test.ts`).
PWA assets in `public/` (`manifest.webmanifest`, `sw.js`, icons).

## Roadmap

- A2 level: more categories, longer dialogues and stories
- Optional real native-speaker audio if recordings become available
  (listening is impossible without it — no fake AI voices)
- Account sync across devices (progress is localStorage + export codes)
- Native Darija review pass and real teacher correction of writing

## Layout & mobile UX (2026-12-20 redesign)

- **Home is headed sections, no duplicate hub cards**: ☀️ Lyoum/Aujourd'hui
  (one compact card: daily-goal ring or onboarding goal picker, review-due
  count + button, Top 30 day verbs, daily mission, daily challenge state,
  conversation of the day, français-facile mot du jour, install hint) →
  ⚡ Bda b zerba/Quick start (📱 Scroll, 🔍 Décodeur, ⭐ Top 30 verbes) →
  📚 T3allem/Learn grid (Categories, Grammaire, 🗣️ Oral, 📖 Lecture,
  📚 Histoires, 🧪 Labo, 💬 Phrasebook, 🎙️ Prononciation, plus Méthodes /
  Conjugaison / Niveau / DELF chips) → 🏆 Masters (Verbes, Adjectifs,
  🎮 Jeux) → 🗺️ Parcours learning path (same locks/stars logic).
- **Nav (bottom mobile + top desktop, same 5)**: 🏠 Accueil, 📱 Scroll,
  🗂️ Apprendre (categories view, with section chips), 💬 Conversations,
  📊 Taqaddom — labels localized Darija/EN/Français facile. Active pill
  behind icon+label, ≥56px, safe-area padding. Learn-ish views highlight
  Apprendre, conversation-ish highlight Conversations, daily/review
  highlight Accueil. In Scroll the header + bottom nav hide and the feed
  owns the full screen (it has its own exit).
- **Header fits 320px**: streak+XP in one pill, compact language segmented
  control (Da/EN/🇫🇷 under 400px, Darija/EN/🇫🇷 FR above, full aria-labels),
  44px search + dark-mode buttons, fox logo (wordmark from 560px), sticky
  with safe-area top. Dark mode unchanged.
- **Polish**: skeleton pulse cards for lazy sections, `active:scale-[.98]`
  pressed states (`.btn-chunky` + `.pressable`), toasts above the bottom
  nav with safe-area offset, empty states keep a CTA, focus-visible rings.
- Deep links: `?go=games` and `?go=scroll` both work (whitelist in
  `lib/notifications.ts`).

## 🎮 Games hub

Eight mini-games over the existing data (no audio, no mic), in
`components/Games.tsx` + pure generators in `lib/games.ts`
(`tests/games.test.ts`). Instructions in Darija / English / 🇫🇷 français
facile; dark mode and 320px layouts preserved.

- **🧠 Memory Pairs** — 6 pairs, French word ↔ meaning, flip cards,
  moves + timer, XP by moves/time.
- **🎯 Pendu** — hangman from the vocabulary, clue = meaning + category,
  A–Z + accents keyboard (é è ê à ç ù î ô), 7 lives, fox gallows stages.
- **🔀 Anagramme** — unscramble a word or a verb form (5 rounds), tap
  letters to build, hint (meaning + first letter) costs XP.
- **⚡ Vrai ou Faux** — 60-second true/false sprint (translations,
  adjective agreement, verb forms) with a streak multiplier (×1–×4)
  and a mistake review at the end.
- **🏗️ Phrase Builder** — rebuild 5 sentences from oral chunks and
  verb trios (Hier / Aujourd'hui / Demain), shuffled tiles, race timer,
  wrong tile shakes.
- **🎡 Roue des verbes** — spin the wheel (reduced-motion safe), type
  the « je » form in the landed tense, accent-tolerant check, 5 rounds.
- **🃏 Bingo des mots** — 3×3 French words, meaning prompts, complete a
  line to win or push for the full card; 3 mistakes ends the game.
- **👑 Boss Battle** — Lina 🦊 has 10 HP, you have 3 hearts ❤️;
  10 mixed questions (vocab / verb / adjective / oral / reading),
  correct = −1 HP, 3-streak = critical hit −2 HP 💥, lose = review
  your mistakes.
- **🔗 Match** — link card to the existing Match game in Categories
  (not rebuilt).

A ⭐ game of the day rotates by date and pays a +10 XP bonus once per
day. Weak/due SRS items are weighted into every generator, answers feed
word/verb/adjective progress, the mistake notebook and skill stats, and
best scores / games played / boss wins persist in progress
(`gameBest`, `gamesPlayed`, `dailyGameDay`, `bossWins` — old saves merge
safely). Three achievements: first game 🎮, boss win 👑, 10 games 🕹️.
XP is capped per game (≤25 + daily bonus).

## Guided learning + dark-mode contrast (2026-12-20)
- Home is guided only: one "Start Today's Session" button + Review / Continue Learning / Speaking Practice cards + progress strip. The full library lives in 🧭 Explore (bottom nav).
- Unified SRS queue (words, verbs, adjectives, oral, story phrases) with 1/3/7/14/30-day ladder, Again/Hard/Good/Easy grades, lapses, varied test types, auto-enroll on chapter/dialogue finish, resume-where-you-left-off, 7-day forecast in Taqaddom. Speaking = typed roleplay + read aloud (no audio, by design).
- Dark-mode contrast audit: fixed white-on-white panels (`bg-white text-ink` flipped in dark), darkened bright card/gradient/button colors for white text, readable placeholders, regression scan in `tests/contrast.test.ts`.
