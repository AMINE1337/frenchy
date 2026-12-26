/**
 * قصة بصوت حقيقي — one rendered real-voice story file.
 *
 * A single MP3 the learner plays once and then just listens and
 * repeats in earbuds: hear the phrase in a real human voice,
 * silence to say it aloud, hear it once more, silence again,
 * next phrase by itself. 26 work phrases in story order
 * (rendez-vous → au travail → sécurité → je peux le faire →
 * je parle un peu français → merci), looped 4 times.
 *
 * No synthetic voice was used. This is an adaptation (selection,
 * ordering, repeat silences, looping) shared under CC BY-SA 4.0.
 * The audio is stored as base64 text chunks in data/ and served
 * same-origin by app/story-real-voices.mp3/route.ts (a binary
 * public/ file cannot ship through text-only snapshot pushes),
 * so the native player can seek, download and keep playing locked.
 */
export const STORY_AUDIO = {
  src: "/story-real-voices.mp3",
  downloadName: "frenchy-story-real-voices.mp3",
  durationLabel: "12:41",
  durationSeconds: 12 * 60 + 41,
  sizeBytes: 4565094,
  sizeLabel: "4.4 MB",
  loops: 4,
} as const;

/** The 26 phrases, in the exact order they are heard. */
export const STORY_AUDIO_PHRASES: string[] = [
  "Comment ça va ?",
  "J’ai un rendez-vous à 14 h 30.",
  "Je suis au travail.",
  "Je suis en service.",
  "Soyez à l’heure.",
  "Puis-je commencer ?",
  "Commencez ici.",
  "Allons-y !",
  "Faites attention !",
  "Travaillez lentement !",
  "Je suis en sécurité.",
  "Aidez-moi.",
  "Je peux le faire.",
  "Je vais essayer.",
  "Laissez-moi essayer.",
  "Je peux y arriver.",
  "Je parle un peu français.",
  "Je suis en train d’apprendre le français.",
  "Parlez français, s’il vous plaît.",
  "Pouvons-nous parler ?",
  "Cela peut-il attendre ?",
  "Je peux attendre.",
  "Nous pouvons attendre.",
  "Je suis fatigué !",
  "Je dois partir.",
  "merci",
];

export const STORY_AUDIO_SOURCES = [
  {
    label: "vlecomte · Tatoeba · CC BY-SA 4.0",
    href: "https://tatoeba.org",
    note: "phrases 1–25",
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
