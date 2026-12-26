/**
 * نهاري بصوتي — أنا اللي درت.
 *
 * One rendered real-voice audio file, first person, like the
 * YouTube day narration the learner asked for: a real human voice
 * says what "I" did today — woke up, ate, left, arrived, toured
 * the work, answered the interview, signed on, came home — and
 * the learner repeats each line as if he did it himself.
 * Hear the phrase, silence to say it aloud, hear it once more,
 * silence again, next phrase by itself. 42 phrases in day order,
 * looped 3 times. One tap, phone in pocket, walking.
 *
 * Honest coverage: every line below is the exact transcript of a
 * verified real recording (Tatoeba CC BY-SA 4.0, speaker
 * vlecomte; « merci » Lingua Libre/Wikimedia Commons CC BY-SA 4.0,
 * speaker Punsisil). No synthetic voice was used. Exact
 * recordings for some day steps do not exist under an allowed
 * licence — washing face/hands, taking the train, signing the
 * contract, and any « parce que … » reason line were searched
 * and not found, so they are absent rather than faked; the arc
 * uses the closest real first-person lines that exist.
 * This is an adaptation (selection, ordering, repeat silences,
 * looping) shared under CC BY-SA 4.0.
 * The audio is stored as base64 text chunks in data/ and served
 * same-origin by app/day-real-voices.mp3/route.ts (a binary
 * public/ file cannot ship through text-only snapshot pushes),
 * so the native player can seek, download and keep playing locked.
 */
export const DAY_AUDIO = {
  src: "/day-real-voices.mp3",
  downloadName: "frenchy-day-real-voices.mp3",
  durationLabel: "15:47",
  durationSeconds: 15 * 60 + 47,
  sizeBytes: 4736749,
  sizeLabel: "4.5 MB",
  loops: 3,
} as const;

export interface DayAudioChapter {
  titleDarija: string;
  titleEnglish: string;
  titleFrench: string;
  phrases: string[];
}

/** The 42 phrases, in the exact order they are heard, by chapter. */
export const DAY_AUDIO_CHAPTERS: DayAudioChapter[] = [
  {
    titleDarija: "الصباح في الدار",
    titleEnglish: "Morning at home",
    titleFrench: "Le matin à la maison",
    phrases: [
      "Je suis au lit.",
      "J'ai sommeil !",
      "Je me lèverai.",
      "Je suis reposé.",
      "Je suis propre.",
      "J'ai préparé du thé.",
      "Je mange du pain.",
      "Je mange des fruits.",
    ],
  },
  {
    titleDarija: "الخروج والطريق",
    titleEnglish: "Leaving and the road",
    titleFrench: "Le départ et la route",
    phrases: [
      "Je pars maintenant.",
      "Je dois partir.",
      "Je suis rapide.",
      "Je suis prudent.",
      "Je peux attendre.",
      "J'arrive.",
    ],
  },
  {
    titleDarija: "الوصول",
    titleEnglish: "Arrival",
    titleFrench: "L'arrivée",
    phrases: [
      "J’ai un rendez-vous à 14 h 30.",
      "Je suis tout à fait prêt.",
      "Je suis calme.",
      "Je suis patient.",
    ],
  },
  {
    titleDarija: "الجولة والخدمة",
    titleEnglish: "The tour and the work",
    titleFrench: "La visite et le travail",
    phrases: [
      "Je suis au travail.",
      "Je suis en service.",
      "Je suis en sécurité.",
      "Je suis en train de travailler.",
      "Je vais essayer.",
      "Je peux le faire.",
    ],
  },
  {
    titleDarija: "أجوبة المقابلة",
    titleEnglish: "Interview answers",
    titleFrench: "Les réponses de l'entretien",
    phrases: [
      "Je parle un peu français.",
      "Je suis en train d'apprendre le français.",
      "Je veux apprendre le français.",
      "J'ai étudié le français.",
      "Je suis sérieux !",
      "Je suis honnête.",
      "Je suis ordonné.",
      "Je suis sincère.",
      "Je peux y arriver.",
    ],
  },
  {
    titleDarija: "العقد",
    titleEnglish: "The contract",
    titleFrench: "Le contrat",
    phrases: [
      "J'ai dit oui.",
      "J'ai été engagé.",
      "Je travaillerai.",
      "Puis-je commencer ?",
      "Je suis si heureux.",
    ],
  },
  {
    titleDarija: "الرجوع للدار",
    titleEnglish: "Coming home",
    titleFrench: "Le retour à la maison",
    phrases: [
      "Je suis fatigué !",
      "Je suis revenu.",
      "Je suis à la maison.",
      "merci",
    ],
  },
];

export const DAY_AUDIO_PHRASES: string[] = DAY_AUDIO_CHAPTERS.flatMap((c) => c.phrases);

export const DAY_AUDIO_SOURCES = [
  {
    label: "vlecomte · Tatoeba · CC BY-SA 4.0",
    href: "https://tatoeba.org",
    note: "phrases 1–41",
  },
  {
    label: "Punsisil · Wikimedia Commons · CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:LL-Q150_(fra)-Punsisil-merci.wav",
    note: "« merci »",
  },
  {
    label: "CC BY-SA 4.0",
    href: "https://creativecommons.org/licenses/by-sa/4.0/",
    note: "adaptation",
  },
] as const;
