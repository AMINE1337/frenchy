// Pure answer-evaluation logic for the guided scenes.
// No DOM, no React: everything here is unit-testable (see tests/evaluate.test.ts).
//
// The engine looks for intent, tense, who did it and to whom — never plain
// keyword matching. Negation is checked first so that
// "Je ne l'ai pas envoyé" / "J'ai rien envoyé" can never count as "sent".

export type Branch = "sent" | "sending_now" | "will_send" | "not_yet" | "unclear";

export interface AddressEvaluation {
  /** What the answer actually means, regardless of what was expected. */
  branch: Branch;
  /** True when the detected meaning matches the situation the learner was given. */
  meaningReached: boolean;
  /** True when the target structure (double pronoun: "je te l'…") was used. */
  targetUsed: boolean;
  /** True when the answer is negated (pas / rien / jamais / pas encore…). */
  negated: boolean;
  /** Short machine-readable reason, for feedback copy in the UI. */
  reason:
    | "ok"
    | "negated_not_sent"
    | "wrong_tense"
    | "unclear"
    | "empty";
}

/** Lowercase, strip accents, unify apostrophes, drop punctuation. */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘`´']/g, " ")
    .replace(/[-–—]/g, " ")
    .replace(/[.,;:!?…«»"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const NEGATION = /\b(pas|rien|jamais|aucun|aucune|non)\b/;
const PAS_ENCORE = /\bpas encore\b/;

// envoyer, all the forms a learner might produce (normalized, no accents).
const FUTURE =
  /\b(enverrai|enverras|enverra|enverrons|enverrez|enverront|vais envoyer|vas envoyer|va envoyer|allons envoyer|allez envoyer|vont envoyer)\b/;
const PAST =
  /\b(ai|as|a|avons|avez|ont)\s+(deja\s+)?(envoye|envoyee|envoyees|envoyes)\b|\bc est fait\b|\bdeja envoye\b/;
const PRESENT =
  /\b(envoie|envoies|envoyons|envoyez|envoient)\b|\ben train de\b/;
// A present-tense form + a future time marker reads as a promise in everyday French.
const FUTURE_MARKER =
  /\b(ce soir|demain|apres|plus tard|tout a l heure|dans \w+ minutes?|vers \w+ heures?)\b/;
const PAST_MARKER = /\b(hier|avant|ce matin|tout a l heure)\b/;

/** Double-pronoun target: "je te l'envoie", "je te l'ai envoyée", "je t'enverrai…" (recipient + thing). */
function usesDoublePronoun(n: string): boolean {
  return (
    /\bje te l (envoie|ai|enverrai)\b/.test(n) ||
    /\bje te la\b/.test(n) ||
    /\bje te l\b/.test(n) ||
    /\bje vous l\b/.test(n)
  );
}

/**
 * Evaluate an answer to « T'as envoyé l'adresse ? ».
 * `expected` is the situation card the learner was given.
 */
export function evaluateAddressAnswer(raw: string, expected: Branch): AddressEvaluation {
  const n = normalize(raw);
  if (!n) {
    return { branch: "unclear", meaningReached: false, targetUsed: false, negated: false, reason: "empty" };
  }

  const negated = NEGATION.test(n);
  const targetUsed = usesDoublePronoun(n);

  // Negation first: "pas encore", "j'ai rien envoyé", "je ne l'ai pas envoyée",
  // a bare "non" — all mean it has NOT been sent.
  if (PAS_ENCORE.test(n) || (negated && (PAST.test(n) || PRESENT.test(n) || FUTURE.test(n) || /\benvoy/.test(n)))) {
    return {
      branch: "not_yet",
      meaningReached: expected === "not_yet",
      targetUsed,
      negated: true,
      reason: expected === "not_yet" ? "ok" : "negated_not_sent",
    };
  }
  if (/^non\b/.test(n) && !PAST.test(n) && !PRESENT.test(n) && !FUTURE.test(n)) {
    return {
      branch: "not_yet",
      meaningReached: expected === "not_yet",
      targetUsed,
      negated: true,
      reason: expected === "not_yet" ? "ok" : "negated_not_sent",
    };
  }

  let branch: Branch = "unclear";
  if (FUTURE.test(n)) branch = "will_send";
  else if (PAST.test(n)) branch = "sent";
  else if (PRESENT.test(n)) branch = FUTURE_MARKER.test(n) && !/\bmaintenant\b|\bla tout de suite\b/.test(n) ? "will_send" : "sending_now";
  else if (/\bje m en occupe\b|\bc est bon\b|\bca y est\b/.test(n)) branch = "sending_now";
  else if (PAST_MARKER.test(n) && /\boui\b/.test(n)) branch = "sent";

  // A bare "oui" to "T'as envoyé…?" means yes, it's sent.
  if (branch === "unclear" && /^oui\b/.test(n)) branch = "sent";

  const meaningReached = branch === expected;
  return {
    branch,
    meaningReached,
    targetUsed,
    negated,
    reason: branch === "unclear" ? "unclear" : meaningReached ? "ok" : "wrong_tense",
  };
}

export interface FlipEvaluation {
  meaningReached: boolean;
  /** "Elle me l'envoie." — the full double-pronoun target. */
  targetUsed: boolean;
  /** "Elle m'envoie l'adresse." — accepted stepping stone. */
  steppingStone: boolean;
  /** Direction flipped the wrong way, e.g. "Je la lui envoie." */
  wrongDirection: boolean;
}

/** Evaluate the pronoun flip: « Et si c'est elle qui t'envoie l'adresse ? » */
export function evaluatePronounFlip(raw: string): FlipEvaluation {
  const n = normalize(raw);
  const targetUsed = /\belle me l envoie\b|\belle me la envoie\b/.test(n);
  const steppingStone = /\belle m envoie\b/.test(n) || /\belle m a envoye\b/.test(n);
  const wrongDirection =
    /\bje (la|lui|te) (lui |l )?envoie\b/.test(n) || /\bje l envoie a elle\b/.test(n) || /\belle te l envoie\b/.test(n);
  return {
    meaningReached: targetUsed || steppingStone,
    targetUsed,
    steppingStone: steppingStone && !targetUsed,
    wrongDirection,
  };
}

/** Loose check for the "Tu l'as envoyée à qui ?" follow-up. */
export function evaluateRecipientAnswer(raw: string): { meaningReached: boolean; targetUsed: boolean } {
  const n = normalize(raw);
  const targetUsed = usesDoublePronoun(n) || /\bje te la renvoie\b|\bje te l envoie aussi\b/.test(n);
  const namesSomeone = /\ba [a-z]{2,}\b/.test(n) || /\baussi\b/.test(n) || /\brenvoie\b/.test(n);
  return { meaningReached: namesSomeone || targetUsed, targetUsed };
}

/** Loose check for "Vers quelle heure ?" / "Tu l'enverras quand ?". */
export function evaluateWhenAnswer(raw: string): { meaningReached: boolean } {
  const n = normalize(raw);
  const hasTime =
    /\b(heure|heures|midi|minuit|soir|demain|apres|vers|dans|matin|boulot|travail|rentrant)\b/.test(n) ||
    /\b\d{1,2}\s*h\b/.test(n) ||
    /\b(une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze)\b/.test(n);
  return { meaningReached: hasTime };
}

/** Exact-ish check for the pronoun drill (accepts oral contractions). */
export function matchesSentence(raw: string, target: string): boolean {
  const a = normalize(raw).replace(/'/g, " ").replace(/\s+/g, " ").trim();
  const b = normalize(target).replace(/'/g, " ").replace(/\s+/g, " ").trim();
  return a === b;
}
