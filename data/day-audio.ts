/**
 * نهاري بصوتي — أنا اللي درت، حول المقابلة الجاية.
 * Redone 2026-12-26 after learner said content was bad/repeated:
 * 16 unique short first-person lines in interview-subject chapters
 * (presentation/French, appointment/arrival, tour/safety/work,
 * motivation/start/children), no repeats, no generic filler.
 * Hear, silence to repeat, repeat once, silence, next; looped 3x.
 * Every line exact transcript of verified real recording
 * vlecomte, Tatoeba CC BY-SA 4.0. No synthetic voice.
 * Honest coverage: exact recordings for livreur/plongeur/hôtel/
 * pâtisserie experience, scanner/charges, disponibilité, hygiène,
 * contract 15 days do not exist under allowed licence (searched,
 * rate-limited harvest); absent rather than faked. Closest real
 * interview-subject lines used. Adaptation CC BY-SA 4.0.
 * Audio base64 chunks served by app/day-real-voices.mp3/route.ts.
 */
export const DAY_AUDIO = {
  src: "/day-real-voices.mp3",
  downloadName: "frenchy-day-real-voices.mp3",
  durationLabel: "5:52",
  durationSeconds: 352,
  sizeBytes: 2818125,
  sizeLabel: "2.8 MB",
  loops: 3,
} as const;

export interface DayAudioChapter {
  titleDarija: string;
  titleEnglish: string;
  titleFrench: string;
  phrases: string[];
}

export const DAY_AUDIO_CHAPTERS: DayAudioChapter[] = [
  {
    titleDarija: "تقديم راسي والفرنسية",
    titleEnglish: "Presentation and French",
    titleFrench: "Présentation et français",
    phrases: ["Je parle un peu français.", "Je suis sérieux !", "Je suis propre.", "Je suis rapide."],
  },
  {
    titleDarija: "الموعد والوصول",
    titleEnglish: "Appointment and arrival",
    titleFrench: "Rendez-vous et arrivée",
    phrases: ["J’ai un rendez-vous à 14 h 30.", "Je dois partir.", "Je peux attendre.", "Je suis au travail."],
  },
  {
    titleDarija: "الجولة والسلامة والخدمة",
    titleEnglish: "Tour safety and work",
    titleFrench: "Visite sécurité et travail",
    phrases: ["Je suis en sécurité.", "Je suis en service.", "Je peux le faire.", "Je peux y arriver."],
  },
  {
    titleDarija: "الدافع والبداية والأطفال",
    titleEnglish: "Motivation start and children",
    titleFrench: "Motivation début et enfants",
    phrases: ["Je veux apprendre le français.", "Je travaillerai.", "Puis-je commencer ?", "J'adore les enfants."],
  },
];

export const DAY_AUDIO_PHRASES: string[] = DAY_AUDIO_CHAPTERS.flatMap((c) => c.phrases);

export const DAY_AUDIO_SOURCES = [
  { label: "vlecomte · Tatoeba · CC BY-SA 4.0", href: "https://tatoeba.org", note: "all phrases" },
  { label: "CC BY-SA 4.0", href: "https://creativecommons.org/licenses/by-sa/4.0/", note: "adaptation" },
] as const;
