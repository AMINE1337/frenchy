/**
 * Identity — the app is about YOU once you sign in (or set your name).
 *
 * The fictional protagonist is "Adam" by default (signed out, no name set).
 * When the user is signed in (Google display name / e-mail) or has set
 * «الاسم ديالي» in their profile, the home greeting, stories, scripts,
 * missions, titles and callbacks use their first name instead — applied
 * at presentation time only, authored content stays fictional in source.
 * The name always comes from the user's own account/profile, never
 * hardcoded.
 */

export const DEFAULT_PROTAGONIST = "Adam";

export type NameSource = "custom" | "account" | "email" | "script" | "default";

export interface Identity {
  /** first name shown across the app ("Adam" when signed out / unset) */
  name: string;
  source: NameSource;
  /** true when the name is really the user's (signed in or set by hand) */
  isPersonal: boolean;
}

export interface IdentityInputs {
  /** «الاسم ديالي» — editable name in the profile, wins over everything */
  customName?: string | null;
  /** Google/Firebase display name */
  accountName?: string | null;
  /** signed-in e-mail (fallback when there is no display name) */
  accountEmail?: string | null;
  /** first name typed in the speaking-scripts profile */
  scriptPrenom?: string | null;
}

const clean = (v?: string | null): string =>
  (v ?? "").replace(/\s+/g, " ").trim().slice(0, 40);

/** First name from a full display name ("Yassine Benali" -> "Yassine"). */
export function firstNameOf(displayName?: string | null): string {
  const full = clean(displayName);
  if (!full) return "";
  return full.split(" ")[0].slice(0, 24);
}

/** Readable first name from an e-mail prefix ("yassine.benali99@…" -> "Yassine"). */
export function nameFromEmail(email?: string | null): string {
  const prefix = clean(email).split("@")[0] ?? "";
  const first = prefix.split(/[._\-+]+/).filter(Boolean)[0] ?? "";
  const letters = first.replace(/[0-9]+$/g, "");
  if (letters.length < 2) return "";
  return letters.charAt(0).toUpperCase() + letters.slice(1);
}

export function resolveIdentity(inputs: IdentityInputs): Identity {
  const custom = firstNameOf(inputs.customName);
  if (custom) return { name: custom, source: "custom", isPersonal: true };
  const account = firstNameOf(inputs.accountName);
  if (account) return { name: account, source: "account", isPersonal: true };
  const fromEmail = nameFromEmail(inputs.accountEmail);
  if (fromEmail) return { name: fromEmail, source: "email", isPersonal: true };
  const script = firstNameOf(inputs.scriptPrenom);
  if (script && script !== DEFAULT_PROTAGONIST) {
    return { name: script, source: "script", isPersonal: true };
  }
  return { name: DEFAULT_PROTAGONIST, source: "default", isPersonal: false };
}

/** Identity from progress state (+ live cloud user when available). */
export function identityFromState(
  state: {
    customName?: string;
    accountName?: string;
    accountEmail?: string;
    scriptProfile?: { prenom?: string };
  },
  cloudUser?: { name?: string | null; email?: string | null } | null,
): Identity {
  return resolveIdentity({
    customName: state.customName,
    accountName: cloudUser?.name ?? state.accountName,
    accountEmail: cloudUser?.email ?? state.accountEmail,
    scriptPrenom: state.scriptProfile?.prenom,
  });
}

/**
 * Replace the fictional protagonist with the user's first name in a piece
 * of display text. Latin "Adam" and Arabic «آدم» both become the name
 * as-is (Latin names stay Latin; an Arabic «الاسم ديالي» shows in Arabic).
 * Lowercase ids/slugs are never touched. Other characters stay.
 */
export function personalizeText(text: string, name?: string | null): string {
  const n = clean(name);
  if (!text || !n || n === DEFAULT_PROTAGONIST) return text;
  return text
    .replace(/(?<![A-Za-zÀ-ÖØ-öø-ÿ])Adam(?![A-Za-zÀ-ÖØ-öø-ÿ])/g, n)
    .replace(/آدم|ادام/g, n);
}

/* Presentation-layer singleton: the page sets the current name once per
 * render, and the text choke points (pick / darijaAr / tri / direct story
 * renders) personalize through it — same pattern as the Darija converter. */
let currentName: string | null = null;

export function setPersonalName(name?: string | null): void {
  const n = clean(name);
  currentName = n && n !== DEFAULT_PROTAGONIST ? n : null;
}

export function getPersonalName(): string | null {
  return currentName;
}

/** Personalize with the current signed-in/set name (no-op when signed out). */
export function personalize(text: string): string {
  return currentName ? personalizeText(text, currentName) : text;
}

/** Avatar initial for the header/home circle. */
export function nameInitial(name: string): string {
  const n = clean(name);
  return n ? n.charAt(0).toUpperCase() : "?";
}
