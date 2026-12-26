/**
 * نهاري بصوتي by level — A1 short, then longer and longer.
 *
 * A1 is the original day file (data/day-audio.ts): one short
 * first-person sentence at a time. A2/B1/B2 chain real recorded
 * first-person sentences into one repeat unit: A2 = 2 sentences,
 * B1 = 3, B2 = 4, so each unit he must hold and repeat gets
 * progressively longer. Hear the whole unit, silence to say it
 * aloud, hear it once more, silence, next unit. Looped 3 times.
 *
 * Honest coverage: every sentence is the exact transcript of a
 * verified real recording, speaker vlecomte, Tatoeba CC BY-SA 4.0
 * (harvested 2026-12-26, licence-filtered; CC BY-NC and unknown
 * licences skipped). One dominant voice. No synthetic voice.
 * Longer single recorded sentences with parce que / quand / mais
 * reasons were searched and none exist under an allowed licence,
 * so length grows by chaining real sentences instead of faking
 * one long sentence. Adaptation shared under CC BY-SA 4.0.
 * Audio stored as base64 text chunks, served same-origin by
 * app/day-real-voices-<level>.mp3/route.ts.
 */
export type DayAudioLevel = "A1" | "A2" | "B1" | "B2";

export interface DayAudioLevelConfig {
  level: DayAudioLevel;
  src: string;
  downloadName: string;
  durationLabel: string;
  durationSeconds: number;
  sizeBytes: number;
  sizeLabel: string;
  loops: number;
  /** sentences chained into one repeat unit */
  sentencesPerUnit: number;
  /** repeat units in heard order; A1 units are single sentences */
  units: string[][];
}

export const DAY_AUDIO_LEVELS: Record<Exclude<DayAudioLevel, "A1">, DayAudioLevelConfig> = {
  A2: {
    level: "A2", src: "/day-real-voices-a2.mp3", downloadName: "frenchy-day-real-voices-a2.mp3",
    durationLabel: "6:46", durationSeconds: 406, sizeBytes: 2029588, sizeLabel: "2.0 MB", loops: 3, sentencesPerUnit: 2,
    units: [
      ["Je me suis détendu.", "Je me suis entraîné."],
      ["J'ai fait du riz.", "Je mange beaucoup."],
      ["Je dois courir.", "Je vais aller le chercher."],
      ["Je suis curieux.", "Je suis méticuleux."],
      ["Je suis en bonne santé.", "Je suis vivant."],
      ["Je suis en train de discuter.", "Je parle déjà français."],
      ["J'étudie le français chez moi.", "J'apprends aussi le français."],
      ["Je suis humble.", "Je suis normal."],
      ["J'ai besoin de temps.", "Je veux du temps."],
      ["Je peux y parvenir.", "J'arrive à le faire."],
      ["Je suis excité.", "Je suis chanceux."],
      ["J'étais fatigué.", "Je me sentais bien."]
    ],
  },
  B1: {
    level: "B1", src: "/day-real-voices-b1.mp3", downloadName: "frenchy-day-real-voices-b1.mp3",
    durationLabel: "8:06", durationSeconds: 486, sizeBytes: 2432410, sizeLabel: "2.4 MB", loops: 3, sentencesPerUnit: 3,
    units: [
      ["J'ai appris le français à Paris.", "Je suis en train d'apprendre le français.", "Je veux apprendre le français."],
      ["Je dois apprendre le français.", "Je dois étudier le français.", "J'étudie toujours le français."],
      ["Je sais un peu parler français.", "Je parle français et anglais.", "Je préfère écrire en français."],
      ["Je me suis senti en sécurité.", "Je suis tout à fait prêt.", "Je peux y arriver."],
      ["Je dois être là-bas à 14 h 30.", "Je peux attendre.", "Je suis calme."],
      ["J'ai appris un peu de français.", "J'ai étudié le français.", "J'apprends désormais le français."],
      ["Je suis en train de travailler.", "Je suis en service.", "Je suis sérieux !"],
      ["Je suis revenu.", "Je suis à la maison.", "Je suis si heureux."]
    ],
  },
  B2: {
    level: "B2", src: "/day-real-voices-b2.mp3", downloadName: "frenchy-day-real-voices-b2.mp3",
    durationLabel: "8:09", durationSeconds: 489, sizeBytes: 2444053, sizeLabel: "2.4 MB", loops: 3, sentencesPerUnit: 4,
    units: [
      ["Je pensais que j'avais jusqu'à deux heures et demie.", "Je dois y être à 2 h 30.", "Je suis plus rapide.", "Je peux le faire."],
      ["J'ai appris le français par moi-même.", "Je ne suis pas bon en français.", "J'apprends également le français.", "Je suis patient."],
      ["Je ne parle pas français du tout.", "Je ne sais pas parler français.", "J'apprends le français à l'école.", "J'étudie le français à l'école."],
      ["Je veux un rapport complet avant quatorze heures trente.", "Je suis en train de conduire.", "Je suis en train de payer.", "Je suis honnête."],
      ["J'ai été en retard.", "Je me suis remis.", "Je suis ordonné.", "Je suis prudent."],
      ["J'ai dit oui.", "Je travaillerai.", "Puis-je commencer ?", "Je suis fatigué !"]
    ],
  },
};

export const DAY_AUDIO_LEVEL_SOURCES = [
  { label: "vlecomte · Tatoeba · CC BY-SA 4.0", href: "https://tatoeba.org", note: "all sentences" },
  { label: "CC BY-SA 4.0", href: "https://creativecommons.org/licenses/by-sa/4.0/", note: "adaptation" },
] as const;
