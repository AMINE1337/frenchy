/**
 * نهاري بصوتي by level, redone around interview subjects.
 * A1 short unique lines; A2/B1/B2 coherent chained units
 * (cuisine/cantinier, presentation/French, work/safety,
 * contract/équipe), no phrase repeated across any level.
 * Every sentence exact transcript of verified real recording
 * vlecomte, Tatoeba CC BY-SA 4.0. No synthetic voice.
 * Honest coverage: exact experience/scanner/charges/disponibilité/
 * hygiène/15-day contract recordings do not exist under allowed
 * licence; closest real subject lines used, never faked.
 * Adaptation CC BY-SA 4.0. Audio base64 chunks, server routes.
 */
export type DayAudioLevel = "A1" | "A2" | "B1" | "B2";
export interface DayAudioLevelConfig {
  level: DayAudioLevel; src: string; downloadName: string;
  durationLabel: string; durationSeconds: number; sizeBytes: number;
  sizeLabel: string; loops: number; sentencesPerUnit: number; units: string[][];
}
export const DAY_AUDIO_LEVELS: Record<Exclude<DayAudioLevel, "A1">, DayAudioLevelConfig> = {
  A2: {
    level: "A2", src: "/day-real-voices-a2.mp3", downloadName: "frenchy-day-real-voices-a2.mp3",
    durationLabel: "5:06", durationSeconds: 306, sizeBytes: 2446893, sizeLabel: "2.4 MB", loops: 3, sentencesPerUnit: 2,
    units: [
      [
            "J'apprécie la cuisine française.",
            "Je mange du pain."
      ],
      [
            "Je parle français.",
            "Je parle français et anglais."
      ],
      [
            "Je suis en train de travailler.",
            "Je suis en train d'apprendre le français."
      ],
      [
            "Je sais un peu parler français.",
            "J'apprends le français maintenant."
      ],
      [
            "Je me sens en sécurité.",
            "Je suis plus rapide."
      ],
      [
            "Fais attention !",
            "Allons-y !"
      ],
      [
            "Apporte à manger.",
            "Je mange beaucoup."
      ],
      [
            "Parlons en français.",
            "Pouvons-nous parler ?"
      ]
],
  },
  B1: {
    level: "B1", src: "/day-real-voices-b1.mp3", downloadName: "frenchy-day-real-voices-b1.mp3",
    durationLabel: "6:17", durationSeconds: 377, sizeBytes: 3016269, sizeLabel: "3.0 MB", loops: 3, sentencesPerUnit: 3,
    units: [
      [
            "J'essaye d'apprendre le français.",
            "Je dois apprendre le français.",
            "Apprendre le français est utile."
      ],
      [
            "J'ai appris le français à l'école.",
            "J'étudie le français à l'école.",
            "Apprendre le français demande du temps."
      ],
      [
            "Je ne comprends pas le français.",
            "Parlez français, s'il vous plaît.",
            "Apprenez-moi le français, s'il vous plaît."
      ],
      [
            "Je me suis senti en sécurité.",
            "Sommes-nous en sécurité ?",
            "Vous êtes en sécurité."
      ],
      [
            "Cuisine pour moi.",
            "Cuisinez pour moi.",
            "Le pain français est délicieux."
      ],
      [
            "Je voudrais étudier le français.",
            "Étudions le français.",
            "Je rêve en français."
      ]
],
  },
  B2: {
    level: "B2", src: "/day-real-voices-b2.mp3", downloadName: "frenchy-day-real-voices-b2.mp3",
    durationLabel: "4:45", durationSeconds: 285, sizeBytes: 2278125, sizeLabel: "2.3 MB", loops: 3, sentencesPerUnit: 4,
    units: [
      [
            "Je devrais apprendre le français.",
            "Je dois étudier le français.",
            "Je préfère écrire en français.",
            "Votre français s'améliore."
      ],
      [
            "Comment ça va ?",
            "Comment est la vie ?",
            "Ton français est excellent.",
            "Pourquoi étudions-nous le français ?"
      ],
      [
            "Leur contrat expire le vingt octobre.",
            "Quelle équipe !",
            "Nous commencerons.",
            "Dites au revoir."
      ],
      [
            "Cela peut-il attendre ?",
            "Nous pouvons attendre.",
            "Nous ne pouvons pas partir.",
            "Laissez-moi parler."
      ]
],
  },
};
export const DAY_AUDIO_LEVEL_SOURCES = [
  { label: "vlecomte · Tatoeba · CC BY-SA 4.0", href: "https://tatoeba.org", note: "all sentences" },
  { label: "CC BY-SA 4.0", href: "https://creativecommons.org/licenses/by-sa/4.0/", note: "adaptation" },
] as const;
