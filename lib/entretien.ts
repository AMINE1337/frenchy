/**
 * « Décrocher un entretien » logic — rule-based recruteur (no external AI,
 * no audio). One question at a time; the learner answers first, then gets a
 * short Darija correction + one simple model sentence to repeat.
 * Visa line is gated: only trained when the profile explicitly opts in to
 * "vls-ts-etudiant-valide". Default = generic documents answer.
 */
import { entretienDialogues, VISA_LINE, type EntretienDialogue, type EntretienEnding, type EntretienStep } from "../data/entretien";
import { normalizeFr } from "./speaking";
import { getPersonalName } from "./identity";

export type VisaStatus = "" | "vls-ts-etudiant-valide" | "autre";

export interface EntretienProfile {
  visaStatus: VisaStatus;
  /** free text, e.g. "Je suis disponible le soir et le week-end." — never invented */
  disponibilites: string;
}

export const emptyEntretienProfile: EntretienProfile = { visaStatus: "", disponibilites: "" };

export interface SlotValues { prenom: string; ville: string; disponibilites: string }

export function slotValues(
  scriptProfile: { prenom?: string; ville?: string } | undefined,
  profile: EntretienProfile,
): SlotValues {
  return {
    prenom: scriptProfile?.prenom?.trim() || getPersonalName() || "Adam",
    ville: scriptProfile?.ville?.trim() || "…",
    disponibilites:
      profile.disponibilites.trim() ||
      "Je peux m'adapter à vos horaires. Dites-moi ce qu'il vous faut.",
  };
}

export function fillEntretien(text: string, slots: SlotValues): string {
  return text
    .split("{prenom}").join(slots.prenom)
    .split("{ville}").join(slots.ville)
    .split("{disponibilites}").join(slots.disponibilites);
}

/** Model answer for a step, with visa gating + slots filled. */
export function modelFor(step: EntretienStep, profile: EntretienProfile, slots: SlotValues): string {
  if (step.kind === "visa" && profile.visaStatus === "vls-ts-etudiant-valide") return VISA_LINE;
  return fillEntretien(step.moi, slots);
}

export function oralFor(step: EntretienStep, profile: EntretienProfile, slots: SlotValues): string {
  if (step.kind === "visa" && profile.visaStatus === "vls-ts-etudiant-valide") return VISA_LINE;
  return fillEntretien(step.oral, slots);
}

export function keywordsFor(step: EntretienStep, profile: EntretienProfile): string[] {
  if (step.kind === "visa" && profile.visaStatus === "vls-ts-etudiant-valide") {
    return ["visa", "étudiant", "validé", "montrer"];
  }
  return step.keywords;
}

export type EntretienError = "empty" | "missing-keywords" | "tu-register" | "short";

export interface AnswerCheck {
  score: number; // 0..1
  ok: boolean;
  missing: string[];
  errors: EntretienError[];
  /** short correction in Darija (Arabic script) */
  correctionDarija: string;
}

export function checkAnswer(step: EntretienStep, typed: string, profile: EntretienProfile): AnswerCheck {
  const norm = ` ${normalizeFr(typed)} `;
  const keywords = keywordsFor(step, profile);
  const missing = keywords.filter((k) => !norm.includes(` ${normalizeFr(k)} `) && !norm.includes(normalizeFr(k)));
  const errors: EntretienError[] = [];
  if (!typed.trim()) errors.push("empty");
  if (missing.length) errors.push("missing-keywords");
  // register: « tu / ton / te » to the responsable is the classic mistake
  if (/\b(tu|ton|ta|tes)\b/.test(normalizeFr(typed))) errors.push("tu-register");
  if (typed.trim() && normalizeFr(typed).split(" ").length < 3) errors.push("short");

  const kwScore = keywords.length ? (keywords.length - missing.length) / keywords.length : 1;
  let score = typed.trim() ? kwScore : 0;
  if (errors.includes("tu-register")) score = Math.min(score, 0.5);
  if (errors.includes("short")) score = Math.min(score, 0.5);
  const ok = score >= 0.6 && !errors.includes("tu-register");

  let correctionDarija: string;
  if (errors.includes("empty")) correctionDarija = "ما جاوبتيش. جرّب غير بجملة قصيرة، ولا كليكي على « Aide-moi à répondre ».";
  else if (errors.includes("tu-register")) correctionDarija = "رد البال: مع المسؤول كنقولو « vous » ماشي « tu ». عاود الجملة بـ vous.";
  else if (ok && !missing.length) correctionDarija = "مزيان بزاف! الجملة واضحة ومهذبة. عاود قولها بصوت عالي.";
  else if (ok) correctionDarija = `مزيان، المعنى وصل. زيد هاد الكلمات: ${missing.join("، ")}.`;
  else correctionDarija = `قريب! خاصك هاد الكلمات المهمة: ${missing.join("، ") || "جملة أطول شوية"}. شوف الجملة النموذج وعاودها.`;

  return { score, ok, missing, errors, correctionDarija };
}

/** Help levels: 1 = chunks, 2 = first words, 3 = full model. Never before a tap. */
export function helpFor(step: EntretienStep, level: 1 | 2 | 3, profile: EntretienProfile, slots: SlotValues): string {
  const model = modelFor(step, profile, slots);
  if (level === 1) return step.chunks.map((c) => fillEntretien(c, slots)).join("  ·  ");
  if (level === 2) return model.split(" ").slice(0, 4).join(" ") + " …";
  return model;
}

/**
 * Training outcome: good answers can still end in CV/rappel (the dialogue's
 * authored ending is the ceiling); weak answers downgrade entretien -> cv.
 * The responsable never accepts automatically.
 */
export function trainingEnding(dialogue: EntretienDialogue, avgScore: number): EntretienEnding {
  if (dialogue.ending === "entretien" && avgScore < 0.5) return "cv";
  return dialogue.ending;
}

export interface EntretienSummary {
  pct: number;
  stars: number;
  keySentences: string[];
  improveDarija: string;
}

export function summarize(
  dialogue: EntretienDialogue,
  checks: AnswerCheck[],
  profile: EntretienProfile,
  slots: SlotValues,
): EntretienSummary {
  const pct = checks.length
    ? Math.round((checks.reduce((a, c) => a + c.score, 0) / checks.length) * 100)
    : 0;
  const stars = pct >= 85 ? 3 : pct >= 60 ? 2 : pct >= 35 ? 1 : 0;
  const keySentences = dialogue.steps
    .filter((s) => s.key)
    .slice(0, 2)
    .map((s) => modelFor(s, profile, slots));
  const errCounts = new Map<EntretienError, number>();
  for (const c of checks) for (const e of c.errors) errCounts.set(e, (errCounts.get(e) ?? 0) + 1);
  const top = [...errCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const improveDarija =
    top === "tu-register"
      ? "ركّز على « vous » مع المسؤول في كل جملة."
      : top === "missing-keywords"
        ? "حفظ الكلمات المهمة في كل جواب (disponible، entretien، rappeler…)."
        : top === "empty" || top === "short"
          ? "جاوب ديما بجملة كاملة، وخا تكون قصيرة."
          : "عاود نفس الحوار وحاول تجاوب بلا مساعدة.";
  return { pct, stars, keySentences, improveDarija };
}

export function dialogueById(id: string): EntretienDialogue | undefined {
  return entretienDialogues.find((d) => d.id === id);
}
