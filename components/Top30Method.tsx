"use client";

/**
 * Top 30 objective phrase game — fun-upgrade UI.
 * Hook-first teach sheet over the visible board, winding world map,
 * playable collection/shop, juicy board. Phrase drills and board missions
 * are tapped/built and checked by the app. No speaking, recording,
 * self-grading, typing or TTS in this game; a real-audio button only ever
 * appears when a verified recording helper returns one (see finish check).
 *
 * Newer logic APIs (stakes, moods, growth, events, chest choices, daily
 * quest/seed, shop kinds...) are consumed defensively through the module
 * namespace so this UI compiles and degrades gracefully whether or not
 * each helper has landed yet.
 */
import { useEffect, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { top30Verbs, verbById, type MasterVerb } from "../data/verb-master";
import * as Top30Logic from "../lib/top30-method";
import {
  TOP30_CONTINUE_MOVES,
  TOP30_CONTINUE_PRICE,
  TOP30_GROUPS,
  TOP30_LEVEL_NODES,
  TOP30_POWERUP_PRICES,
  TOP30_TENSE_MARKERS,
  top30AdvanceTeach,
  top30AnswerMission,
  top30AnswerTeach,
  top30AreAdjacent,
  top30BoardGoalMet,
  top30BuyPowerup,
  top30ClaimChest,
  top30CollectedTarget,
  top30ContinueAfterMission,
  top30ContinueWithCoins,
  top30CurrentMission,
  top30CurrentNodeIndex,
  top30CurrentTeachStep,
  top30DarijaMeaning,
  top30DueVerbIds,
  top30ExitMatch,
  top30FarmFriend,
  top30LevelNode,
  top30MethodCounts,
  top30MissionsMet,
  top30NextNodeId,
  top30PatternNote,
  top30PlaySwap,
  top30PosKey,
  top30PresentLadder,
  top30RestartMatch,
  top30ScenarioForGroup,
  top30SetBuiltTiles,
  top30SetSelectedPos,
  top30TenseChunk,
  top30Timeline,
  top30UseBlast,
  top30UseHint,
  top30UseShuffle,
  top30UseUndo,
  top30WiltingVerbIds,
  type Top30CascadeStep,
  type Top30MatchSession,
  type Top30MethodState,
  type Top30Mission,
  type Top30ObjectiveFields,
  type Top30Pos,
  type Top30PowerupId,
  type Top30PronounId,
  type Top30Tile,
  type Top30TileKind,
} from "../lib/top30-method";
import {
  loadTop30SoundMuted,
  playTop30Sound,
  saveTop30SoundMuted,
  startTop30Ambience,
  stopTop30Ambience,
  top30Haptic,
  type Top30SoundKind,
} from "../lib/top30-sound";
import { TOP30_PHRASE_CONTEXT_LABELS, top30PhrasesForVerb } from "../data/top30-phrases";
import { top30RealAudioFor } from "../lib/top30-real-audio";

/* ---------------- defensive access to newer logic APIs ---------------- */

type AnyRecord = Record<string, unknown>;
const logic = Top30Logic as unknown as Record<string, unknown>;

function asRecord(value: unknown): AnyRecord {
  return value && typeof value === "object" ? (value as AnyRecord) : {};
}

/** Call a logic helper if it exists; never throw into the UI. */
function callLogic<T>(name: string, fallback: T, ...args: unknown[]): T {
  const fn = logic[name];
  if (typeof fn !== "function") return fallback;
  try {
    const result = (fn as (...a: unknown[]) => unknown)(...args);
    return (result ?? fallback) as T;
  } catch {
    return fallback;
  }
}

function hasLogic(name: string): boolean {
  return typeof logic[name] === "function";
}

/** Extra session/state/tile fields that may not be in the types yet. */
function extra(value: unknown): AnyRecord {
  return asRecord(value);
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function copy(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

function dirProps(lang: HelpLang) {
  return lang === "darija" ? { dir: "rtl" as const, lang: "ar" } : {};
}

/** Pick a {darija,english,francais}-shaped value in the help language. */
function pickLang(lang: HelpLang, value: unknown): string {
  if (typeof value === "string") return value;
  const record = asRecord(value);
  const suffix = lang === "darija" ? "Darija" : lang === "english" ? "English" : "Francais";
  return str(record[lang]) || str(record[`label${suffix}`]) || str(record[`title${suffix}`])
    || str(record.english) || str(record.labelEnglish) || str(record.darija) || str(record.francais);
}

/** Verb meaning strictly in the help language (no mixed-language lines). */
function meaningText(verb: MasterVerb, lang: HelpLang): string {
  if (lang === "darija") return top30DarijaMeaning(verb);
  if (lang === "francais") return verb.francais;
  return verb.english;
}

/** Named friend: personalName when logic provides it, species name else. */
function friendPersonalName(verbId: string, lang: HelpLang): string {
  const friend = extra(top30FarmFriend(verbId));
  const personal = pickLang(lang, friend.personalName);
  if (personal) return personal;
  return copy(
    lang,
    str(friend.nameDarija),
    str(friend.nameEnglish),
    str(friend.nameFrancais),
  );
}

function friendSpeciesName(verbId: string, lang: HelpLang): string {
  const friend = top30FarmFriend(verbId);
  return copy(lang, friend.nameDarija, friend.nameEnglish, friend.nameFrancais);
}

/** Stakes line: why this verb/friend matters today. */
function stakesLine(verbId: string, lang: HelpLang): string {
  const stakes = callLogic<unknown>("top30LevelStakes", null, verbId);
  const line = pickLang(lang, stakes);
  if (line) return line;
  const friend = top30FarmFriend(verbId);
  const name = friendPersonalName(verbId, lang);
  const produce = copy(lang, friend.produceDarija, friend.produceEnglish, friend.produceFrancais);
  return copy(
    lang,
    `${name} محتاجك اليوم: تعلم الفعل باش تجمع ${produce}.`,
    `${name} needs you today: learn the verb to harvest the ${produce}.`,
    `${name} a besoin de toi aujourd'hui : apprends le verbe pour récolter ${produce}.`,
  );
}

export type Top30Mood = "idle" | "happy" | "worried" | "thirsty" | "win";

function normalizeMood(value: unknown): Top30Mood {
  const mood = str(value).toLowerCase();
  if (mood.includes("win") || mood.includes("harvest") || mood.includes("celebrat")) return "win";
  if (mood.includes("thirst") || mood.includes("wilt") || mood.includes("dry")) return "thirsty";
  if (mood.includes("worr") || mood.includes("sad") || mood.includes("nudge")) return "worried";
  if (mood.includes("happy") || mood.includes("joy")) return "happy";
  return "idle";
}

/** Growth stage 0 seed · 1 sprout · 2 leaves · 3 flower. */
function growthStageIndex(correct: number): number {
  const fromLogic = callLogic<unknown>("top30GrowthStage", null, correct);
  if (typeof fromLogic === "number") return Math.max(0, Math.min(3, Math.floor(fromLogic)));
  const label = (typeof fromLogic === "string"
    ? fromLogic
    : str(asRecord(fromLogic).id) || str(asRecord(fromLogic).stage)).toLowerCase();
  if (label.includes("flower") || label.includes("bloom") || label.includes("fleur")) return 3;
  if (label.includes("leav") || label.includes("bush") || label.includes("feuille")) return 2;
  if (label.includes("sprout") || label.includes("shoot") || label.includes("pousse")) return 1;
  if (label.includes("seed") || label.includes("graine")) return 0;
  if (correct >= 6) return 3;
  if (correct >= 4) return 2;
  if (correct >= 2) return 1;
  return 0;
}

function growthLabel(stage: number, lang: HelpLang): string {
  const labels: [string, string, string][] = [
    ["زريعة", "Seed", "Graine"],
    ["برعم", "Sprout", "Pousse"],
    ["ورق", "Leaves", "Feuilles"],
    ["وردة", "Flower", "Fleur"],
  ];
  return copy(lang, ...labels[Math.max(0, Math.min(3, stage))]);
}

/** Ambient farm loop after the first tap; stops on mute/unmount. */
function useFarmAmbience(muted: boolean) {
  useEffect(() => {
    if (muted) { stopTop30Ambience(); return; }
    const start = () => startTop30Ambience(false);
    window.addEventListener("pointerdown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      stopTop30Ambience();
    };
  }, [muted]);
}

/** Count-up number for win rewards; instant under reduced motion. */
function useCountUp(target: number, active: boolean): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) { setValue(0); return; }
    if (reducedMotion() || target <= 0) { setValue(target); return; }
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / 900);
      setValue(Math.round(target * (1 - (1 - t) * (1 - t))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active]);
  return value;
}

export function Top30MeaningBlock({
  verb,
  big = true,
  lang = "darija",
}: {
  verb: MasterVerb;
  big?: boolean;
  lang?: HelpLang;
}) {
  return (
    <div className="min-w-0 text-center">
      <p
        {...dirProps(lang)}
        className={`${big ? "text-4xl" : "text-2xl"} font-bold leading-snug break-words`}
      >
        {meaningText(verb, lang)}
      </p>
    </div>
  );
}

export const TOP30_CROP_NAMES: Record<Top30TileKind, { darija: string; english: string; francais: string }> = {
  tomato: { darija: "ماطيشة", english: "tomatoes", francais: "tomates" },
  melon: { darija: "دلاح", english: "melons", francais: "pastèques" },
  eggplant: { darija: "دنجال", english: "eggplants", francais: "aubergines" },
  pumpkin: { darija: "يقطين", english: "pumpkins", francais: "citrouilles" },
  carrot: { darija: "خيزو", english: "carrots", francais: "carottes" },
  corn: { darija: "ذرة", english: "corn", francais: "maïs" },
  berry: { darija: "فراولة", english: "strawberries", francais: "fraises" },
};

export function Top30CropArt({ kind }: { kind: Top30TileKind }) {
  const shine = <ellipse cx="38" cy="34" rx="13" ry="8" fill="#FFFFFF" opacity=".55" transform="rotate(-24 38 34)" />;
  switch (kind) {
    case "tomato":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="tomato">
          <circle cx="50" cy="58" r="36" fill="#E63312" />
          <ellipse cx="50" cy="68" rx="29" ry="24" fill="#C81E0A" opacity=".45" />
          <path d="M50 26 Q40 12 26 16 Q38 24 44 30 Q46 16 50 10 Q54 16 56 30 Q62 24 74 16 Q60 12 50 26" fill="#2E9E3B" />
          <path d="M50 24 Q52 14 60 10" stroke="#1E7A28" strokeWidth="5" fill="none" strokeLinecap="round" />
          {shine}
        </svg>
      );
    case "melon":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="melon">
          <circle cx="50" cy="55" r="38" fill="#3FA33F" />
          <path d="M34 22 Q24 55 34 88 M50 17 Q42 55 50 93 M66 22 Q76 55 66 88" stroke="#1E7A28" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8" />
          <path d="M52 18 Q58 6 70 8 Q62 14 60 20" stroke="#2E9E3B" strokeWidth="4" fill="none" strokeLinecap="round" />
          {shine}
        </svg>
      );
    case "eggplant":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="eggplant">
          <path d="M58 30 Q88 44 82 72 Q76 96 48 94 Q22 92 24 66 Q26 40 58 30" fill="#6D28C9" />
          <path d="M58 30 Q88 44 82 72 Q78 88 62 93 Q80 60 58 30" fill="#4C1D95" opacity=".55" />
          <path d="M44 34 Q48 14 66 12 Q58 22 62 32 Q74 24 82 30 Q68 42 54 40 Q42 42 44 34" fill="#2E9E3B" />
          <ellipse cx="40" cy="56" rx="9" ry="16" fill="#FFFFFF" opacity=".4" transform="rotate(18 40 56)" />
        </svg>
      );
    case "pumpkin":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="pumpkin">
          <ellipse cx="50" cy="60" rx="40" ry="33" fill="#F58A07" />
          <path d="M34 32 Q24 60 34 88 M50 27 Q44 60 50 93 M66 32 Q76 60 66 88" stroke="#D96C02" strokeWidth="5" fill="none" opacity=".8" />
          <path d="M48 28 Q46 12 60 8 Q58 20 56 28 Z" fill="#2E7A28" />
          {shine}
        </svg>
      );
    case "carrot":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="carrot">
          <path d="M50 34 Q62 36 60 50 Q56 74 50 94 Q44 74 40 50 Q38 36 50 34" fill="#F97316" />
          <path d="M43 52 Q50 55 57 52 M45 66 Q50 68 55 66" stroke="#C2410C" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M50 34 Q40 16 26 14 Q38 28 44 34 Q46 14 54 6 Q56 22 54 34 Q64 18 76 16 Q64 30 56 36 Z" fill="#2E9E3B" />
          <ellipse cx="45" cy="48" rx="5" ry="10" fill="#FFFFFF" opacity=".45" transform="rotate(10 45 48)" />
        </svg>
      );
    case "corn":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="corn">
          <ellipse cx="50" cy="50" rx="24" ry="40" fill="#FACC15" />
          {[34, 46, 58, 70].map((y) => (
            <path key={y} d={`M28 ${y} Q50 ${y + 7} 72 ${y}`} stroke="#EAB308" strokeWidth="4" fill="none" />
          ))}
          {[40, 50, 60].map((x) => (
            <path key={x} d={`M${x} 14 Q${x - 3} 50 ${x} 86`} stroke="#EAB308" strokeWidth="4" fill="none" />
          ))}
          <path d="M30 88 Q16 60 24 34 Q34 58 38 84 Z M70 88 Q84 60 76 34 Q66 58 62 84 Z" fill="#2E9E3B" />
          {shine}
        </svg>
      );
    case "berry":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="strawberry">
          <path d="M50 94 Q18 66 22 42 Q26 22 50 22 Q74 22 78 42 Q82 66 50 94" fill="#E6334D" />
          <path d="M50 94 Q18 66 22 42 Q24 30 34 25 Q30 58 50 94" fill="#BE123C" opacity=".5" />
          {[[38, 44], [52, 40], [64, 48], [44, 60], [58, 64], [50, 78]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3" ry="4.5" fill="#FDE68A" />
          ))}
          <path d="M50 26 Q38 10 24 14 Q36 24 44 28 Q46 12 54 8 Q56 20 58 28 Q68 16 80 16 Q66 28 56 30 Z" fill="#2E9E3B" />
          {shine}
        </svg>
      );
  }
}


function StarIcon({ filled, size = 22 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 2.5 L14.9 8.6 L21.5 9.5 L16.7 14.1 L17.9 20.7 L12 17.5 L6.1 20.7 L7.3 14.1 L2.5 9.5 L9.1 8.6 Z"
        fill={filled ? "#FACC15" : "#9CA3AF"}
        stroke={filled ? "#B45309" : "#6B7280"}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {filled && <path d="M12 4.5 L13.8 8.4 L12 10 L10.2 8.4 Z" fill="#FEF08A" />}
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden>
      <rect x="5" y="10" width="14" height="10" rx="2.5" fill="#78350F" stroke="#451A03" strokeWidth="1.6" />
      <path d="M8 10 V7.5 a4 4 0 0 1 8 0 V10" fill="none" stroke="#451A03" strokeWidth="2.4" />
      <circle cx="12" cy="14.6" r="1.9" fill="#FDE68A" />
      <rect x="11.2" y="14.6" width="1.6" height="3" rx=".8" fill="#FDE68A" />
    </svg>
  );
}

function ChestIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="6" y="26" width="52" height="30" rx="5" fill="#92400E" stroke="#451A03" strokeWidth="3" />
      <path d="M6 30 Q6 12 32 12 Q58 12 58 30 Z" fill="#B45309" stroke="#451A03" strokeWidth="3" />
      <rect x="6" y="28" width="52" height="6" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
      <rect x="27" y="24" width="10" height="16" rx="3" fill="#FDE047" stroke="#B45309" strokeWidth="2.4" />
      <circle cx="32" cy="31" r="2.6" fill="#92400E" />
      <path d="M14 18 Q32 12 50 18" stroke="#FDE68A" strokeWidth="3" fill="none" opacity=".7" />
    </svg>
  );
}

function CoinIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="inline-block align-[-3px]">
      <circle cx="12" cy="12" r="10" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
      <circle cx="12" cy="12" r="6.5" fill="none" stroke="#F59E0B" strokeWidth="2" />
      <ellipse cx="9" cy="8" rx="3" ry="2" fill="#FEF9C3" opacity=".9" transform="rotate(-24 9 8)" />
    </svg>
  );
}

/** Growth visual: seed → sprout → leaves → flower. */
export function Top30GrowthPlant({ stage, size = 44 }: { stage: number; size?: number }) {
  const s = Math.max(0, Math.min(3, stage));
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      role="img"
      aria-label={growthLabel(s, "english")}
      className="top30-growth shrink-0"
      data-stage={s}
    >
      <ellipse cx="30" cy="52" rx="20" ry="6" fill="#92400E" />
      <ellipse cx="30" cy="50" rx="16" ry="4.5" fill="#B45309" />
      {s === 0 && (
        <>
          <ellipse cx="30" cy="46" rx="6" ry="8" fill="#D97706" stroke="#92400E" strokeWidth="2" transform="rotate(-14 30 46)" />
          <path d="M27 41 Q30 38 33 41" stroke="#92400E" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {s >= 1 && (
        <path d="M30 50 Q29 38 30 28" stroke="#15803D" strokeWidth="4" fill="none" strokeLinecap="round" />
      )}
      {s === 1 && (
        <>
          <path d="M30 34 Q18 32 15 22 Q27 23 30 30 Z" fill="#22C55E" />
          <path d="M30 30 Q42 28 45 18 Q33 19 30 26 Z" fill="#16A34A" />
        </>
      )}
      {s >= 2 && (
        <>
          <path d="M30 42 Q14 40 10 28 Q26 29 30 38 Z" fill="#22C55E" />
          <path d="M30 38 Q46 36 50 24 Q34 25 30 34 Z" fill="#16A34A" />
          <path d="M30 32 Q20 24 22 14 Q31 19 30 28 Z" fill="#4ADE80" />
          <path d="M30 32 Q40 24 38 14 Q29 19 30 28 Z" fill="#22C55E" />
        </>
      )}
      {s === 3 && (
        <g className="top30-growth-flower">
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cx="30"
              cy="12"
              rx="6"
              ry="9"
              fill="#F472B6"
              stroke="#BE185D"
              strokeWidth="1.6"
              transform={`rotate(${angle} 30 20)`}
            />
          ))}
          <circle cx="30" cy="20" r="6" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

function AccessoryArt({ accessory }: { accessory?: string }) {
  if (!accessory) return null;
  const id = accessory.toLowerCase();
  if (id.includes("glass") || id.includes("lunette")) {
    return (
      <g aria-hidden>
        <circle cx="46" cy="60" r="11" fill="rgb(224 242 254 / .45)" stroke="#1F2937" strokeWidth="3" />
        <circle cx="74" cy="60" r="11" fill="rgb(224 242 254 / .45)" stroke="#1F2937" strokeWidth="3" />
        <path d="M57 60 H63" stroke="#1F2937" strokeWidth="3" />
      </g>
    );
  }
  if (id.includes("bow") || id.includes("ribbon") || id.includes("noeud")) {
    return (
      <g aria-hidden>
        <path d="M82 30 L66 20 V40 Z M82 30 L98 20 V40 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="82" cy="30" r="5" fill="#F9A8D4" stroke="#9D174D" strokeWidth="2" />
      </g>
    );
  }
  if (id.includes("scarf") || id.includes("echarpe")) {
    return (
      <g aria-hidden>
        <path d="M34 92 Q60 104 86 92 L86 104 Q60 116 34 104 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
        <path d="M74 102 L80 118 L90 112 L84 98 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
      </g>
    );
  }
  if (id.includes("crown") || id.includes("couronne")) {
    return (
      <path d="M38 34 L44 16 L56 28 L62 12 L70 28 L80 16 L84 34 Z" fill="#FDE047" stroke="#B45309" strokeWidth="2.4" strokeLinejoin="round" aria-hidden />
    );
  }
  // Default: farm hat.
  return (
    <g aria-hidden>
      <ellipse cx="60" cy="34" rx="40" ry="9" fill="#FDE68A" stroke="#B45309" strokeWidth="2.4" />
      <path d="M40 34 Q44 14 60 14 Q76 14 80 34 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2.4" />
      <path d="M41 30 Q60 37 79 30" stroke="#DC2626" strokeWidth="5" fill="none" />
    </g>
  );
}

/* ---------------- farm friend avatar ---------------- */

export function Top30FarmAvatar({
  verbId,
  size = 132,
  state = "idle",
  mood,
  locked = false,
  growth,
  growthStage,
  wilting = false,
  accessory,
}: {
  verbId: string;
  size?: number;
  state?: "idle" | "happy" | "nudge" | "harvested";
  mood?: Top30Mood | string;
  locked?: boolean;
  growth?: number;
  growthStage?: number;
  wilting?: boolean;
  accessory?: string;
}) {
  const friend = top30FarmFriend(verbId);
  const resolvedMood: Top30Mood = mood
    ? normalizeMood(mood)
    : state === "happy" ? "happy"
      : state === "harvested" ? "win"
        : state === "nudge" ? (wilting ? "thirsty" : "worried")
          : wilting ? "thirsty" : "idle";
  const color = locked ? "#A8A29E" : friend.color;
  const accent = locked ? "#78716C" : friend.accent;
  const stateClass = resolvedMood === "happy" || resolvedMood === "win" ? "top30-friend-happy"
    : resolvedMood === "worried" || resolvedMood === "thirsty" ? "top30-friend-nudge"
      : "top30-friend";
  const horned = ["cow", "goat", "deer", "donkey", "rabbit", "horse"].includes(friend.feature);
  const eared = ["cat", "dog", "bear", "pig", "hedgehog", "mole", "owl"].includes(friend.feature);
  const beaked = ["duck", "swan", "chicken", "rooster", "turkey", "owl", "parrot", "stork"].includes(friend.feature);
  const stage = growthStage ?? (growth !== undefined
    ? (growth >= 100 ? 3 : growth >= 66 ? 2 : growth >= 33 ? 1 : 0)
    : undefined);
  const sad = resolvedMood === "worried" || resolvedMood === "thirsty";
  const eyes = resolvedMood === "win" ? (
    <>
      <path d="M40 60 Q46 53 52 60" stroke="#1F2937" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M68 60 Q74 53 80 60" stroke="#1F2937" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </>
  ) : (
    <>
      <circle cx="46" cy="60" r="4.6" fill="#1F2937" />
      <circle cx="74" cy="60" r="4.6" fill="#1F2937" />
      <circle cx="47.6" cy="58.4" r="1.6" fill="#FFFFFF" />
      <circle cx="75.6" cy="58.4" r="1.6" fill="#FFFFFF" />
      {sad && (
        <>
          <path d="M39 50 L52 54" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          <path d="M81 50 L68 54" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </>
  );
  const mouth = sad
    ? <path d="M52 92 Q60 86 68 92" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
    : resolvedMood === "win"
      ? <path d="M50 86 Q60 98 70 86 Q60 91 50 86" fill="#7F1D1D" stroke="#1F2937" strokeWidth="2.4" strokeLinejoin="round" />
      : <path d="M52 88 Q60 94 68 88" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${friend.nameEnglish} · ${friend.produceEnglish}`}
      data-mood={resolvedMood}
      className={`${stateClass} shrink-0 ${locked ? "opacity-50 grayscale" : ""} ${wilting || resolvedMood === "thirsty" ? "saturate-[.65]" : ""}`}
    >
      <ellipse cx="60" cy="108" rx="42" ry="8" fill="#65A30D" opacity=".35" />
      {friend.kind === "crop" ? (
        <>
          <path d="M60 112 Q58 82 60 58" stroke="#15803D" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M60 92 Q34 84 28 62 Q54 64 60 84 Z" fill="#22C55E" />
          <path d="M60 84 Q86 76 92 54 Q66 56 60 76 Z" fill="#16A34A" />
          <circle cx="60" cy="42" r="27" fill={color} stroke={accent} strokeWidth="3" />
          <circle cx="60" cy="42" r="15" fill={accent} opacity=".85" />
          <circle cx="52" cy="38" r="3.4" fill="#1F2937" />
          <circle cx="68" cy="38" r="3.4" fill="#1F2937" />
          {sad
            ? <path d="M52 52 Q60 46 68 52" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
            : <path d="M52 48 Q60 55 68 48" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />}
        </>
      ) : (
        <>
          {horned && (
            <>
              <path d="M36 36 Q18 24 28 8 Q42 18 44 34 Z" fill="#FDE68A" stroke={accent} strokeWidth="2" />
              <path d="M84 36 Q102 24 92 8 Q78 18 76 34 Z" fill="#FDE68A" stroke={accent} strokeWidth="2" />
            </>
          )}
          {eared && (
            <>
              <circle cx="34" cy="36" r="15" fill={color} stroke={accent} strokeWidth="2.5" />
              <circle cx="86" cy="36" r="15" fill={color} stroke={accent} strokeWidth="2.5" />
              <circle cx="34" cy="36" r="7" fill="#FBCFE8" />
              <circle cx="86" cy="36" r="7" fill="#FBCFE8" />
            </>
          )}
          {(friend.feature === "chicken" || friend.feature === "rooster" || friend.feature === "turkey") && (
            <>
              <circle cx="48" cy="25" r="9" fill="#DC2626" />
              <circle cx="61" cy="20" r="10" fill="#EF4444" />
              <circle cx="73" cy="26" r="8" fill="#DC2626" />
            </>
          )}
          {friend.feature === "bee" && (
            <>
              <ellipse cx="26" cy="52" rx="18" ry="10" fill="#E0F2FE" opacity=".9" transform="rotate(-28 26 52)" />
              <ellipse cx="94" cy="52" rx="18" ry="10" fill="#E0F2FE" opacity=".9" transform="rotate(28 94 52)" />
            </>
          )}
          <ellipse cx="60" cy="66" rx="38" ry="36" fill={color} stroke={accent} strokeWidth="3" />
          {friend.feature === "cow" && (
            <>
              <ellipse cx="38" cy="58" rx="12" ry="9" fill={accent} opacity=".7" />
              <ellipse cx="84" cy="50" rx="9" ry="12" fill={accent} opacity=".6" />
            </>
          )}
          {friend.feature === "bee" && (
            <path d="M30 66 Q60 78 90 66 L90 80 Q60 92 30 80 Z" fill={accent} opacity=".85" />
          )}
          {eyes}
          <ellipse cx="36" cy="74" rx="7" ry="4.5" fill="#F9A8D4" opacity={sad ? ".35" : ".8"} />
          <ellipse cx="84" cy="74" rx="7" ry="4.5" fill="#F9A8D4" opacity={sad ? ".35" : ".8"} />
          {beaked ? (
            <path d="M48 72 L72 72 L60 86 Z" fill="#F97316" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
          ) : (
            <>
              <ellipse cx="60" cy="82" rx="16" ry="11" fill="#FFF7ED" opacity=".9" />
              <circle cx="54" cy="80" r="2.6" fill={accent} />
              <circle cx="66" cy="80" r="2.6" fill={accent} />
              {mouth}
            </>
          )}
        </>
      )}
      <AccessoryArt accessory={accessory} />
      {stage !== undefined && (
        <g transform="translate(82 78) scale(.62)">
          <ellipse cx="30" cy="52" rx="20" ry="6" fill="#92400E" />
          {stage === 0 && <ellipse cx="30" cy="46" rx="6" ry="8" fill="#D97706" stroke="#92400E" strokeWidth="2" transform="rotate(-14 30 46)" />}
          {stage >= 1 && <path d="M30 50 Q29 38 30 28" stroke="#15803D" strokeWidth="4" fill="none" strokeLinecap="round" />}
          {stage === 1 && (
            <>
              <path d="M30 34 Q18 32 15 22 Q27 23 30 30 Z" fill="#22C55E" />
              <path d="M30 30 Q42 28 45 18 Q33 19 30 26 Z" fill="#16A34A" />
            </>
          )}
          {stage >= 2 && (
            <>
              <path d="M30 42 Q14 40 10 28 Q26 29 30 38 Z" fill="#22C55E" />
              <path d="M30 38 Q46 36 50 24 Q34 25 30 34 Z" fill="#16A34A" />
            </>
          )}
          {stage === 3 && (
            <>
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="30" cy="12" rx="6" ry="9" fill="#F472B6" stroke="#BE185D" strokeWidth="1.6" transform={`rotate(${angle} 30 20)`} />
              ))}
              <circle cx="30" cy="20" r="6" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
            </>
          )}
        </g>
      )}
      {(wilting || resolvedMood === "thirsty") && (
        <path d="M102 30 Q112 44 102 52 Q92 44 102 30" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
      )}
      {resolvedMood === "win" && (
        <g fill="#FDE047" stroke="#B45309" strokeWidth="1.4" aria-hidden>
          <path d="M16 34 l2.4 5 5.6.7 -4 3.9 1 5.5 -5-2.7 -5 2.7 1-5.5 -4-3.9 5.6-.7 Z" />
          <path d="M98 66 l2 4.2 4.7.6 -3.4 3.3.9 4.6 -4.2-2.2 -4.2 2.2.9-4.6 -3.4-3.3 4.7-.6 Z" />
        </g>
      )}
    </svg>
  );
}

/** Speech bubble with the friend's consequence/reaction line. */
function FriendBubble({ lang, text }: { lang: HelpLang; text: string }) {
  if (!text) return null;
  return (
    <p {...dirProps(lang)} className="m3-friend-bubble" role="status">
      {text}
    </p>
  );
}

function moodBubble(lang: HelpLang, mood: Top30Mood, verbId: string): string {
  const name = friendPersonalName(verbId, lang);
  switch (mood) {
    case "happy":
      return copy(lang, `${name} فرحان! كمل هكذا 🌱`, `${name} is happy! Keep going 🌱`, `${name} est content ! Continue 🌱`);
    case "win":
      return copy(lang, `${name} كيحتفل معاك! 🎉`, `${name} celebrates with you! 🎉`, `${name} fête ça avec toi ! 🎉`);
    case "thirsty":
      return copy(lang, `${name} عطشان… جاوب صحيح باش تسقيه 💧`, `${name} is thirsty… answer right to water the plant 💧`, `${name} a soif… réponds juste pour arroser 💧`);
    case "worried":
      return copy(lang, `${name} قلقان شوية، عاود بجملة جديدة`, `${name} is a bit worried — try again in a new phrase`, `${name} est un peu inquiet — réessaie avec une nouvelle phrase`);
    default:
      return "";
  }
}

/** Localize machine-readable combo-charge notices from logic. */
function chargeNoticeText(lang: HelpLang, notice: unknown): string {
  const code = str(notice);
  if (!code) return "";
  if (code.includes("festival-rush")) {
    return copy(lang, "اندفاع المهرجان! أضواء زايدة 🎉", "Festival rush! Extra lights 🎉", "Ruée de fête ! Lumières en plus 🎉");
  }
  if (code.includes("mission-reward-special")) {
    return copy(lang, "زرعتي قطعة خاصة ⭐", "Special tile planted ⭐", "Tuile spéciale plantée ⭐");
  }
  if (code.includes("mission-reward-row")) {
    return copy(lang, "مسحتي سطر كامل ↔", "Row cleared ↔", "Ligne effacée ↔");
  }
  if (code.includes("mission-reward-move")) {
    return copy(lang, "حركة زايدة ➕", "+1 move ➕", "+1 coup ➕");
  }
  if (code.includes("combo")) {
    return copy(lang, "شحن الكومبو! قطعة خاصة في اللوحة 🔥", "Combo charge! A special is on the board 🔥", "Charge combo ! Une spéciale est sur le plateau 🔥");
  }
  return code;
}

/* ---------------- compact ladder + timeline (intro card, CV) ---------------- */

export function Top30PresentLadder({
  verb,
  lang,
  selected,
  onSelect,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  selected?: Top30PronounId;
  onSelect?: (pronoun: Top30PronounId) => void;
}) {
  return (
    <ol className="grid grid-cols-2 gap-1.5" aria-label={copy(lang, "سلم الضمائر", "Pronoun ladder", "Échelle des pronoms")}>
      {top30PresentLadder(verb).map(({ pronoun, form }) => {
        const active = selected === pronoun.id;
        const gloss = lang === "darija" ? pronoun.darija : lang === "english" ? pronoun.english : pronoun.label;
        const inner = (
          <>
            <span lang="fr" className="block text-base font-black leading-tight break-words">{form}</span>
            <span {...dirProps(lang)} className="block text-xs font-semibold opacity-60">{gloss}</span>
          </>
        );
        const className = `min-h-[52px] w-full rounded-2xl border-2 px-3 py-2 text-start ${
          active ? "border-[#65A30D] bg-[#ECFCCB]" : "border-[#E7C48A] bg-[#FFF7E0]"
        }`;
        return (
          <li key={pronoun.id}>
            {onSelect ? (
              <button type="button" onClick={() => onSelect(pronoun.id)} aria-pressed={active} className={className}>
                {inner}
              </button>
            ) : (
              <div className={className}>{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Top30PronounTimeline({
  verb,
  lang,
  pronoun,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  pronoun: Top30PronounId;
}) {
  void lang;
  return (
    <ol className="grid gap-1.5">
      {top30Timeline(verb, pronoun).map((row) => (
        <li key={row.tense} className="flex flex-wrap items-baseline gap-x-3 rounded-2xl border-2 border-[#E7C48A] bg-[#FFF7E0] px-3 py-2">
          <span lang="fr" className="text-xs font-black uppercase tracking-wide text-[#92400E]">{row.marker}</span>
          <span lang="fr" className="text-lg font-bold leading-snug break-words">{row.sentence}</span>
        </li>
      ))}
    </ol>
  );
}


/* ---------------- objective drills (tap/build, app-checked) ---------------- */

type ObjectiveItem = Top30ObjectiveFields & {
  id: string;
  promptFr: string;
  answerFr: string;
};

function HighlightedPhrase({ text, form }: { text: string; form?: string }) {
  if (!form || !text.includes(form)) return <>{text}</>;
  const [before, ...rest] = text.split(form);
  return (
    <>
      {before}
      <mark className="rounded-md bg-[#FDE68A] px-1 text-[#451A03]">{form}</mark>
      {rest.join(form)}
    </>
  );
}

function drillInstruction(lang: HelpLang, item: ObjectiveItem): string {
  switch (item.drill) {
    case "buildPhrase":
      return copy(lang, "رتب الكلمات باش تصاوب الجملة", "Tap the words in order to build the phrase", "Touche les mots dans l'ordre pour construire la phrase");
    case "meaningMatch":
      return copy(lang, "اختار الجملة اللي عندها هاد المعنى", "Choose the phrase with this meaning", "Choisis la phrase avec ce sens");
    case "dialogueReply":
    case "scenarioReply":
      return copy(lang, "اختار الجواب الصحيح للمحادثة", "Choose the correct reply", "Choisis la bonne réponse");
    case "pronounFlip":
      return copy(lang, "بدل الضمير واختار الجملة الصحيحة", "Change the pronoun and choose the correct phrase", "Change le pronom et choisis la bonne phrase");
    case "tenseTransform":
      return copy(lang, "شوف كلمة الوقت واختار الشكل الصحيح", "Use the time word and choose the correct form", "Utilise le mot de temps et choisis la bonne forme");
    case "errorHunt":
      return copy(lang, "لقى الغلط واختار الشكل الصحيح", "Find the mistake and choose the correct form", "Trouve l'erreur et choisis la bonne forme");
    default:
      return copy(lang, "اختار الشكل الصحيح في الجملة", "Choose the correct form in the phrase", "Choisis la bonne forme dans la phrase");
  }
}

const ARABIC_RE = /[\u0600-\u06FF]/;

/** Meaning to produce, strictly in the help language. */
function promptMeaning(lang: HelpLang, item: ObjectiveItem): string {
  const record = extra(item);
  if (lang === "darija") return item.promptDarija ?? "";
  if (lang === "english") return item.promptEnglish ?? str(record.promptEnglish);
  return str(record.promptFrancais);
}

/** Choices in the help language when logic provides localized arrays. */
function localizedChoices(lang: HelpLang, item: ObjectiveItem, verb?: MasterVerb): string[] {
  const record = extra(item);
  const localized = lang === "darija" ? record.choicesDarija
    : lang === "english" ? record.choicesEnglish : record.choicesFrancais;
  if (Array.isArray(localized) && localized.length) return localized.map(String);
  const choices = item.choices ?? [];
  if (lang === "english" && verb && choices.some((choice) => ARABIC_RE.test(choice))) {
    const phrases = top30PhrasesForVerb(verb.id);
    return choices.map((choice) => phrases.find((phrase) => phrase.darija === choice)?.english ?? choice);
  }
  if (lang === "francais" && verb && choices.some((choice) => ARABIC_RE.test(choice))) {
    // No French gloss in the phrase bank: distinguish meanings by their
    // real-life context + time marker, never by showing Darija in FR mode.
    const phrases = top30PhrasesForVerb(verb.id);
    return choices.map((choice) => {
      const phrase = phrases.find((item) => item.darija === choice);
      if (!phrase) return choice;
      const context = TOP30_PHRASE_CONTEXT_LABELS[phrase.context];
      return `${context.icon} ${context.francais} · ${TOP30_TENSE_MARKERS[phrase.tense]}`;
    });
  }
  return choices;
}

function ObjectiveFeedback({
  lang,
  item,
  known,
  selected,
  returnsLater,
}: {
  lang: HelpLang;
  item: ObjectiveItem;
  known: boolean;
  selected?: string;
  returnsLater?: boolean;
}) {
  const explanation = copy(
    lang,
    item.explanationDarija ?? "",
    item.explanationEnglish ?? "",
    item.explanationFrancais ?? "",
  );
  const translation = lang === "darija" ? item.translationDarija
    : lang === "english" ? item.translationEnglish : undefined;
  return (
    <div
      role="status"
      className={`mt-3 rounded-2xl border-2 px-4 py-3 text-center ${known ? "border-[#3F6212] bg-[#ECFCCB] text-[#1A2E05]" : "border-[#9A3412] bg-[#FFEDD5] text-[#431407]"}`}
    >
      <p {...dirProps(lang)} className="text-xl font-black">
        {known
          ? copy(lang, "صحيح! برافو", "Correct! Well done", "Correct ! Bravo")
          : copy(lang, "ماشي صحيح، شوف الجواب", "Not correct — see the answer", "Pas correct — regarde la réponse")}
      </p>
      {!known && selected && (
        <p {...dirProps(lang)} className="mt-1 text-sm font-bold opacity-80">
          {copy(lang, "اخترتي:", "You chose:", "Tu as choisi :")}{" "}
          <span lang={ARABIC_RE.test(selected) ? "ar" : "fr"} dir={ARABIC_RE.test(selected) ? "rtl" : "ltr"}>
            {selected}
          </span>
        </p>
      )}
      <p lang="fr" className="mt-1.5 text-2xl font-black leading-snug break-words">
        <HighlightedPhrase text={item.answerFr} form={item.highlightForm} />
      </p>
      {translation && (
        <p {...dirProps(lang)} className="mt-1 font-bold">{translation}</p>
      )}
      {explanation && <p {...dirProps(lang)} className="mt-1.5 font-bold">{explanation}</p>}
      {returnsLater && (
        <p {...dirProps(lang)} className="mt-1 text-sm font-black">
          {copy(lang, "غادي ترجع بجملة جديدة من بعد", "It will return later in a new phrase", "Elle reviendra plus tard dans une nouvelle phrase")}
        </p>
      )}
    </div>
  );
}

function ObjectiveAnswer({
  lang,
  item,
  verb,
  feedback,
  onAnswer,
  sound,
  builtIndexes,
  onBuiltChange,
}: {
  lang: HelpLang;
  item: ObjectiveItem;
  verb?: MasterVerb;
  feedback: { known: boolean; selected: string; returnsLater?: boolean } | null;
  onAnswer: (selected: string) => void;
  sound: (kind: Top30SoundKind) => void;
  builtIndexes?: number[];
  onBuiltChange?: (indexes: number[]) => void;
}) {
  const [localBuilt, setLocalBuilt] = useState<number[]>(builtIndexes ?? []);
  const built = builtIndexes ?? localBuilt;
  const setBuilt = (next: number[] | ((current: number[]) => number[])) => {
    const value = typeof next === "function" ? next(built) : next;
    setLocalBuilt(value);
    onBuiltChange?.(value);
  };
  if (item.tiles?.length) {
    const builtText = built.map((index) => item.tiles?.[index]).join(" ");
    return (
      <div className="mt-3">
        <div
          lang="fr"
          className="m3-build-slot"
          aria-live="polite"
          aria-label={copy(lang, "الجملة اللي كتصاوب", "Your sentence", "Ta phrase")}
        >
          {built.length === 0 ? (
            <span {...dirProps(lang)} className="text-lg font-black opacity-60">
              {copy(lang, "اضغط على الكلمات", "Tap the words", "Touche les mots")}
            </span>
          ) : (
            built.map((index) => (
              <button
                key={index}
                type="button"
                lang="fr"
                disabled={Boolean(feedback)}
                className="m3-build-chip is-in-slot"
                aria-label={`${item.tiles?.[index]} · ${copy(lang, "رجعها", "put it back", "remettre")}`}
                onClick={() => {
                  sound("tap");
                  setBuilt((current) => current.filter((itemIndex) => itemIndex !== index));
                }}
              >
                {item.tiles?.[index]}
              </button>
            ))
          )}
        </div>
        <div className="mt-2.5 flex flex-wrap justify-center gap-2">
          {item.tiles.map((tile, index) => {
            if (built.includes(index)) return null; // chip moved into the slot
            return (
              <button
                key={`${tile}-${index}`}
                type="button"
                lang="fr"
                disabled={Boolean(feedback)}
                className="m3-build-chip"
                onClick={() => {
                  sound("tap");
                  setBuilt((current) => [...current, index]);
                }}
              >
                {tile}
              </button>
            );
          })}
        </div>
        {!feedback && (
          <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2">
            <button
              type="button"
              className="m3-wood-btn min-h-[52px]"
              disabled={!built.length}
              onClick={() => { sound("tap"); setBuilt([]); }}
            >
              {copy(lang, "مسح", "Clear", "Effacer")}
            </button>
            <button
              type="button"
              className="m3-green-btn min-h-[52px] text-lg"
              disabled={built.length < 2}
              onClick={() => onAnswer(builtText)}
            >
              {copy(lang, "تحقق", "Check", "Vérifier")} ✓
            </button>
          </div>
        )}
        {feedback && (
          <ObjectiveFeedback lang={lang} item={item} known={feedback.known} selected={feedback.selected} returnsLater={feedback.returnsLater} />
        )}
      </div>
    );
  }
  const choices = localizedChoices(lang, item, verb);
  const rawChoices = item.choices ?? [];
  return (
    <div className="mt-3">
      <div className="grid gap-2" role="group" aria-label={drillInstruction(lang, item)}>
        {choices.map((choice, index) => {
          const raw = rawChoices[index] ?? choice;
          const isCorrect = raw === item.correctChoice || choice === item.correctChoice;
          const isSelected = feedback?.selected === raw || feedback?.selected === choice;
          const className = feedback && isCorrect
            ? "border-[#3F6212] bg-[#365314] text-white"
            : feedback && isSelected
              ? "border-[#9A3412] bg-[#7C2D12] text-white"
              : "border-[#92400E] bg-[#FFF7E0] text-[#451A03]";
          const arabic = ARABIC_RE.test(choice);
          return (
            <button
              key={`${choice}-${index}`}
              type="button"
              lang={arabic ? "ar" : lang === "english" && item.drill === "meaningMatch" ? "en" : "fr"}
              dir={arabic ? "rtl" : "ltr"}
              disabled={Boolean(feedback)}
              aria-pressed={isSelected}
              className={`min-h-[54px] w-full rounded-2xl border-2 px-4 py-2.5 text-center text-xl font-black leading-snug break-words ${className}`}
              onClick={() => onAnswer(raw)}
            >
              {choice}
              {feedback && isCorrect ? " ✓" : feedback && isSelected ? " ✕" : ""}
            </button>
          );
        })}
      </div>
      {feedback && (
        <ObjectiveFeedback lang={lang} item={item} known={feedback.known} selected={feedback.selected} returnsLater={feedback.returnsLater} />
      )}
    </div>
  );
}

/* ---------------- mini forced match (the 5-second hook) ---------------- */

const MINI_KINDS: Top30TileKind[] = ["tomato", "melon", "eggplant", "pumpkin", "carrot", "corn", "berry"];

function MiniMatch({
  lang,
  targetKind,
  sound,
  onDone,
  variant = 0,
}: {
  lang: HelpLang;
  targetKind: Top30TileKind;
  sound: (kind: Top30SoundKind) => void;
  onDone: () => void;
  variant?: number;
}) {
  const other = MINI_KINDS[(MINI_KINDS.indexOf(targetKind) + 1 + variant) % MINI_KINDS.length];
  // [T T X / X X T]: swipe/tap the bottom-right T up to match three.
  const initial: Top30TileKind[] = variant % 2 === 0
    ? [targetKind, targetKind, other, other, other, targetKind]
    : [other, targetKind, targetKind, targetKind, other, other];
  const [tiles, setTiles] = useState<Top30TileKind[]>(initial);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState(false);
  const dragRef = useRef<{ index: number; x: number; y: number; swiped: boolean } | null>(null);
  const cropName = TOP30_CROP_NAMES[targetKind];

  const trySwap = (a: number, b: number) => {
    if (done || a === b) return;
    const next = [...tiles];
    [next[a], next[b]] = [next[b], next[a]];
    const matched = [0, 1, 2].every((i) => next[i] === targetKind)
      || [3, 4, 5].every((i) => next[i] === targetKind);
    setTiles(next);
    setSelected(null);
    if (matched) {
      setDone(true);
      sound("match");
      window.setTimeout(() => sound("coinFly"), 180);
      onDone();
    } else {
      sound("invalid");
      setShake(true);
      window.setTimeout(() => { setTiles(tiles); setShake(false); }, 320);
    }
  };

  const adjacent = (a: number, b: number) => {
    const ar = Math.floor(a / 3); const ac = a % 3;
    const br = Math.floor(b / 3); const bc = b % 3;
    return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
  };

  const tap = (index: number) => {
    if (done) return;
    if (selected === null) { setSelected(index); sound("tap"); return; }
    if (selected === index) { setSelected(null); return; }
    if (adjacent(selected, index)) trySwap(selected, index);
    else { setSelected(index); sound("tap"); }
  };

  return (
    <div className="m3-mini-match">
      <p {...dirProps(lang)} className="text-center font-black text-[#365314]">
        {done
          ? copy(lang, "برافو! جمعتي ثلاثة 🎉", "Yes! Three matched 🎉", "Bravo ! Trois alignés 🎉")
          : copy(
            lang,
            `بدل باش تجمع ثلاثة ${cropName.darija} — اسحب ولا اضغط جوج حدا بعضياتهم`,
            `Swap to match three ${cropName.english} — swipe, or tap two neighbours`,
            `Échange pour aligner trois ${cropName.francais} — glisse, ou touche deux voisins`,
          )}
      </p>
      <div className={`m3-mini-grid ${shake ? "m3-shake" : ""}`} role="grid" aria-label={copy(lang, "لعبة صغيرة", "Mini match", "Mini jeu")}>
        {tiles.map((kind, index) => (
          <button
            key={index}
            type="button"
            aria-label={`${copy(lang, TOP30_CROP_NAMES[kind].darija, TOP30_CROP_NAMES[kind].english, TOP30_CROP_NAMES[kind].francais)} ${index + 1}`}
            aria-pressed={selected === index}
            className={`m3-tile m3-mini-tile ${selected === index ? "is-selected" : ""} ${done && kind === targetKind ? "is-clearing" : ""} ${!done && ((variant % 2 === 0 && (index === 2 || index === 5)) || (variant % 2 === 1 && (index === 0 || index === 3))) ? "is-hint" : ""}`}
            onPointerDown={(event) => {
              dragRef.current = { index, x: event.clientX, y: event.clientY, swiped: false };
            }}
            onPointerMove={(event) => {
              const drag = dragRef.current;
              if (!drag || drag.swiped || drag.index !== index) return;
              const dx = event.clientX - drag.x;
              const dy = event.clientY - drag.y;
              if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
              drag.swiped = true;
              const row = Math.floor(index / 3);
              const col = index % 3;
              const target = Math.abs(dx) > Math.abs(dy)
                ? { row, col: col + (dx > 0 ? 1 : -1) }
                : { row: row + (dy > 0 ? 1 : -1), col };
              if (target.row >= 0 && target.row < 2 && target.col >= 0 && target.col < 3) {
                trySwap(index, target.row * 3 + target.col);
              }
            }}
            onPointerUp={() => {
              const drag = dragRef.current;
              dragRef.current = null;
              if (drag && !drag.swiped) tap(index);
            }}
            onClick={(event) => { if (event.detail === 0) tap(index); }}
          >
            <Top30CropArt kind={kind} />
          </button>
        ))}
        {done && (
          <div className="m3-confetti" aria-hidden>
            {PARTICLE_COLORS.concat(PARTICLE_COLORS).map((color, i) => (
              <span key={i} style={{ background: color, left: `${6 + i * 8}%`, animationDelay: `${i * 0.06}s` }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const PARTICLE_COLORS = ["#FACC15", "#4ADE80", "#F97316", "#38BDF8", "#F472B6"];
const PARTICLE_DIRS = [
  [-34, -30], [0, -42], [34, -30], [-40, 6], [40, 6], [-24, 30], [24, 30],
] as const;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/** Festival header: the 5 friends, bunting and lit lights. */
function FestivalHeader({
  lang,
  verbIds,
  lights,
  mood,
}: {
  lang: HelpLang;
  verbIds: string[];
  lights: number;
  mood: Top30Mood;
}) {
  const total = 10;
  const litBunting = Math.round((Math.min(lights, total) / total) * 9);
  return (
    <div className="m3-festival" aria-label={copy(lang, "المهرجان", "Festival", "Fête")}>
      <div className="m3-bunting" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className={i < litBunting ? "is-lit" : ""}
            style={{ background: PARTICLE_COLORS[i % PARTICLE_COLORS.length] }}
          />
        ))}
      </div>
      <div className="flex items-end justify-center gap-1">
        {verbIds.slice(0, 5).map((verbId) => (
          <span key={verbId} className="text-center">
            <Top30FarmAvatar verbId={verbId} size={44} mood={mood} />
            <span className="block max-w-[52px] truncate text-[10px] font-black text-[#451A03]">
              {friendPersonalName(verbId, lang)}
            </span>
          </span>
        ))}
      </div>
      <p {...dirProps(lang)} className="text-center text-xs font-black text-[#92400E]">
        {copy(
          lang,
          `أضواء المهرجان: ${Math.min(lights, total)}/${total}`,
          `Festival lights: ${Math.min(lights, total)}/${total}`,
          `Lumières de la fête : ${Math.min(lights, total)}/${total}`,
        )}
      </p>
    </div>
  );
}


/* ---------------- teach sheet (hook first, board visible) ---------------- */

const TEACH_STAGE_LABELS: Record<string, [string, string, string]> = {
  anchor: ["جملة من الحياة", "Daily-life phrase", "Phrase du quotidien"],
  pattern: ["مجموعات الشكل", "Form groups", "Groupes de formes"],
  build: ["تمرين", "Drill", "Exercice"],
  hide: ["المعنى", "Meaning", "Sens"],
  flip: ["بدل الضمير", "Change pronoun", "Changer de pronom"],
  time: ["الوقت", "Time", "Temps"],
  useIt: ["استعملها", "Use it", "Utilise-la"],
  personal: ["استعملها", "Use it", "Utilise-la"],
  ready: ["لعبة قصيرة", "Short game", "Petit jeu"],
  boardTeaser: ["لعبة قصيرة", "Short game", "Petit jeu"],
};

function sessionGrowth(session: Top30MatchSession): { correct: number; stage: number } {
  const record = extra(session);
  const correct = num(record.growthCorrect, session.missionsDone);
  return { correct, stage: growthStageIndex(correct) };
}

function sessionMood(session: Top30MatchSession, feedbackKnown?: boolean | null): Top30Mood {
  if (feedbackKnown === true) return "happy";
  if (feedbackKnown === false) return "thirsty";
  const mood = normalizeMood(extra(session).friendMood);
  if (mood !== "idle") return mood;
  if (session.phase === "won") return "win";
  return "idle";
}

function TeachCard({
  lang,
  state,
  session,
  onStateChange,
  sound,
  onExit,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  session: Top30MatchSession;
  onStateChange: (next: Top30MethodState) => void;
  sound: (kind: Top30SoundKind) => void;
  onExit: () => void;
}) {
  const step = top30CurrentTeachStep(state);
  const [miniDoneFor, setMiniDoneFor] = useState<string | null>(null);
  if (!step) return null;
  const verb = verbById[step.verbId];
  if (!verb) return null;
  const node = top30LevelNode(session.nodeId);
  const cropName = TOP30_CROP_NAMES[session.targetKind];
  const feedback = session.teachFeedback;
  const infoOnly = !step.choices?.length && !step.tiles?.length;
  const pattern = top30PatternNote(verb);
  const context = step.context ? TOP30_PHRASE_CONTEXT_LABELS[step.context] : null;
  const growth = sessionGrowth(session);
  const mood = sessionMood(session, feedback ? feedback.known : null);
  const isHook = step.stage === "anchor" || step.stage === "ready"
    || (step.stage as string) === "boardTeaser";
  const miniDone = miniDoneFor === step.id;
  const festivalLights = num(extra(session).festivalLights, session.missionsDone);
  const instruction = step.stage === "anchor"
    ? copy(lang, "شوف الجملة والمعنى ديال الفعل", "Look at the phrase and the verb meaning", "Regarde la phrase et le sens du verbe")
    : step.stage === "pattern"
      ? copy(lang, "شوف مجموعات الشكل في الحاضر، بلا جدول طويل", "See the present form groups — no long table", "Regarde les groupes au présent, sans long tableau")
      : isHook
        ? copy(lang, "دابا لعبة قصيرة للمراجعة والمكافأة", "Now a short review-and-reward game", "Maintenant un petit jeu de révision et de récompense")
        : drillInstruction(lang, step);
  const translation = lang === "darija" ? step.translationDarija
    : lang === "english" ? step.translationEnglish : undefined;
  const meaning = promptMeaning(lang, step);
  const promptIsArabic = ARABIC_RE.test(step.promptFr);
  const promptText = promptIsArabic && lang !== "darija"
    ? (meaning || meaningText(verb, lang))
    : step.promptFr;

  return (
    <div className="m3-overlay m3-sheet-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "تعلم الفعل", "Learn the verb", "Apprendre le verbe")}>
      <div className="m3-card m3-teach-card m3-sheet">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#365314] px-3 py-1 text-sm font-black text-white">
            {copy(lang, ...(TEACH_STAGE_LABELS[step.stage] ?? TEACH_STAGE_LABELS.build))}
          </span>
          <span className="text-sm font-black opacity-70">
            {session.teachIndex + 1}/{session.teachQueue.length}
          </span>
          <span className="flex items-center gap-1" title={growthLabel(growth.stage, lang)}>
            <Top30GrowthPlant stage={growth.stage} size={30} />
            <span {...dirProps(lang)} className="text-xs font-black text-[#365314]">
              {growthLabel(growth.stage, lang)}
            </span>
          </span>
          <span className="ms-auto flex items-center gap-1">
            <button
              type="button"
              className="rounded-full"
              aria-label={copy(lang, "الصديق ديال المزرعة", "Farm friend", "Ami de la ferme")}
              onClick={() => sound("character")}
            >
              <Top30FarmAvatar verbId={verb.id} size={46} mood={mood} growthStage={growth.stage} />
            </button>
            <button
              type="button"
              className="m3-round-wood"
              aria-label={copy(lang, "اخرج من الدرس", "Exit lesson", "Quitter la leçon")}
              onClick={onExit}
            >✕</button>
          </span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#E7C48A]/70"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={session.teachQueue.length}
          aria-valuenow={session.teachIndex + 1}
        >
          <div
            className="h-full rounded-full bg-[#4D7C0F] transition-all"
            style={{ width: `${((session.teachIndex + 1) / Math.max(1, session.teachQueue.length)) * 100}%` }}
          />
        </div>

        {session.kind === "boss" && (
          <>
            <FestivalHeader lang={lang} verbIds={session.verbIds} lights={festivalLights} mood={mood} />
            <p {...dirProps(lang)} className="mt-1 text-center text-lg font-black text-[#92400E]">
              🎬 {copy(
                lang,
                top30ScenarioForGroup(node?.groupIndex ?? 0).titleDarija,
                top30ScenarioForGroup(node?.groupIndex ?? 0).titleEnglish,
                top30ScenarioForGroup(node?.groupIndex ?? 0).titleFrancais,
              )}
            </p>
          </>
        )}

        <p {...dirProps(lang)} className="mt-2 text-center font-black text-[#365314]">{instruction}</p>
        {context && step.stage !== "anchor" && (
          <p {...dirProps(lang)} className="mt-1 text-center text-sm font-black text-[#92400E]">
            {context.icon} {copy(lang, context.darija, context.english, context.francais)}
          </p>
        )}
        {feedback && <FriendBubble lang={lang} text={moodBubble(lang, mood, verb.id)} />}

        {step.stage === "anchor" && (
          <div className="mt-1 text-center">
            <div className="flex items-center justify-center gap-2">
              <Top30FarmAvatar verbId={verb.id} size={64} mood={mood} growthStage={growth.stage} />
              <div className="min-w-0 text-start">
                <p {...dirProps(lang)} className="font-black leading-tight">
                  {friendPersonalName(verb.id, lang)}
                  <span className="opacity-60"> · {friendSpeciesName(verb.id, lang)}</span>
                </p>
                <p lang="fr" className="m3-intro-verb font-black leading-none break-words">{verb.infinitive}</p>
                <p {...dirProps(lang)} className="text-xl font-bold leading-snug">{meaningText(verb, lang)}</p>
              </div>
            </div>
            <FriendBubble lang={lang} text={stakesLine(verb.id, lang)} />
            <p lang="fr" className="m3-intro-example mt-2 font-bold leading-snug break-words">
              <HighlightedPhrase text={step.answerFr} form={step.highlightForm} />
            </p>
            {translation && (
              <p {...dirProps(lang)} className="mt-1 text-lg font-bold">{translation}</p>
            )}
            <RealAudioButton lang={lang} text={step.answerFr} sound={sound} />
            <MiniMatch
              key={step.id}
              lang={lang}
              targetKind={session.targetKind}
              sound={sound}
              onDone={() => setMiniDoneFor(step.id)}
            />
          </div>
        )}

        {step.stage === "pattern" && (
          <div className="mt-2">
            <p lang="fr" className="text-center text-4xl font-black break-words">
              {pattern.stem}
              {pattern.endings.length > 0 && (
                <span className="text-[#4D7C0F]"> + {pattern.endings.join(" / ")}</span>
              )}
            </p>
            <ol className="mt-3 grid gap-1.5">
              {pattern.groups.map((group) => (
                <li key={group.label} className="flex flex-wrap items-baseline gap-x-3 rounded-2xl border-2 border-[#E7C48A] bg-[#FFF7E0] px-3 py-2 text-[#451A03]">
                  <span lang="fr" className="text-xs font-black uppercase tracking-wide text-[#92400E]">{group.label}</span>
                  <span lang="fr" className="text-lg font-black break-words">{group.forms.join(" · ")}</span>
                </li>
              ))}
            </ol>
            {step.sourceFr && (
              <p lang="fr" className="mt-2 text-center font-black text-[#92400E]">{step.sourceFr}</p>
            )}
            <p {...dirProps(lang)} className="mt-2.5 text-center font-bold text-[#365314]">
              {copy(lang, pattern.noteDarija, pattern.noteEnglish, pattern.noteFrancais)}
            </p>
          </div>
        )}

        {step.stage === "time" && step.tense && (
          <div className="mt-2 rounded-2xl border-2 border-[#E7C48A] bg-[#FFFBEB] px-3 py-2 text-center text-[#451A03]">
            <span lang="fr" className="block font-black">
              {TOP30_TENSE_MARKERS[step.tense]} · {top30TenseChunk(verb, step.tense).chunkFr}
            </span>
            <span {...dirProps(lang)} className="block text-sm font-bold opacity-80">
              {copy(
                lang,
                top30TenseChunk(verb, step.tense).noteDarija,
                top30TenseChunk(verb, step.tense).noteEnglish,
                top30TenseChunk(verb, step.tense).noteFrancais,
              )}
            </span>
          </div>
        )}

        {!infoOnly && (
          <div className="mt-3 text-center">
            <p
              lang={ARABIC_RE.test(promptText) ? "ar" : "fr"}
              dir={ARABIC_RE.test(promptText) ? "rtl" : "ltr"}
              className="text-3xl font-black leading-snug break-words"
            >
              {promptText}
            </p>
            {(step.drill === "dialogueReply" || step.drill === "buildPhrase") && meaning && (
              <p {...dirProps(lang)} className="mt-1 font-black text-[#365314]">
                {copy(lang, "المعنى اللي خاصك تقول:", "Say this meaning:", "Dis ce sens :")} {meaning}
              </p>
            )}
            <ObjectiveAnswer
              key={step.id}
              lang={lang}
              item={step}
              verb={verb}
              feedback={feedback}
              sound={sound}
              builtIndexes={session.builtTileIndexes}
              onBuiltChange={(indexes) => onStateChange(top30SetBuiltTiles(state, indexes))}
              onAnswer={(selected) => {
                const next = top30AnswerTeach(state, selected);
                const known = next.matchSession?.teachFeedback?.known;
                sound(known ? "growth" : "invalid");
                onStateChange(next);
              }}
            />
          </div>
        )}

        {isHook && step.stage !== "anchor" && (
          <div className="mt-1 text-center">
            <div className="flex items-center justify-center gap-2">
              <Top30FarmAvatar verbId={verb.id} size={56} mood={mood} growthStage={growth.stage} />
              <div className="min-w-0 text-start">
                <p {...dirProps(lang)} className="font-black leading-tight">{friendPersonalName(verb.id, lang)}</p>
                <p lang="fr" className="text-3xl font-black leading-none break-words">{verb.infinitive}</p>
                <p {...dirProps(lang)} className="font-bold">{meaningText(verb, lang)}</p>
              </div>
            </div>
            {(step.stage as string) === "boardTeaser" && (
              <>
                <p lang="fr" className="m3-intro-example mt-2 font-bold leading-snug break-words">
                  <HighlightedPhrase text={step.answerFr} form={step.highlightForm} />
                </p>
                {translation && <p {...dirProps(lang)} className="mt-1 font-bold">{translation}</p>}
                <p {...dirProps(lang)} className="mt-1 text-sm font-black text-[#92400E]">
                  💬 {copy(lang, "هاد الجملة كتسناك في اللوحة", "This phrase is waiting on the board", "Cette phrase t'attend sur le plateau")}
                </p>
              </>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 font-black text-[#451A03]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFCCB] px-3 py-1.5">
                <span className="inline-block h-7 w-7"><Top30CropArt kind={session.targetKind} /></span>
                × {session.targetCount} {copy(lang, cropName.darija, cropName.english, cropName.francais)}
              </span>
              <span className="rounded-full bg-[#FEF3C7] px-3 py-1.5">★ {session.targetScore}</span>
              <span className="rounded-full bg-[#E0F2FE] px-3 py-1.5">
                {session.movesLeft} {copy(lang, "حركة", "moves", "coups")}
              </span>
              <span className="rounded-full bg-[#FCE7F3] px-3 py-1.5">
                {session.missionsTarget} {copy(lang, "مهمة بجمل يومية", "daily-phrase missions", "missions de phrases")}
              </span>
            </div>
            <MiniMatch
              key={step.id}
              lang={lang}
              targetKind={session.targetKind}
              sound={sound}
              variant={1}
              onDone={() => setMiniDoneFor(step.id)}
            />
          </div>
        )}

        <div className="m3-teach-actions">
          {((infoOnly && (!isHook || miniDone)) || feedback) && (
            <button
              type="button"
              className="m3-green-btn min-h-[60px] w-full text-xl"
              onClick={() => {
                sound(isHook && step.stage !== "anchor" ? "unlock" : "tap");
                onStateChange(top30AdvanceTeach(state));
              }}
            >
              {isHook && step.stage !== "anchor"
                ? `▶ ${copy(lang, "العب دابا", "Play now", "Jouer maintenant")}`
                : `${copy(lang, "كمل", "Continue", "Continuer")} ▶`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- mission card ---------------- */

type MissionRewardKind = "special" | "row" | "move";

function MissionRewardChoices({
  lang,
  state,
  onStateChange,
  sound,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  sound: (kind: Top30SoundKind) => void;
}) {
  const choices: { kind: MissionRewardKind; icon: string; darija: string; english: string; francais: string }[] = [
    { kind: "special", icon: "⭐", darija: "ازرع نجمة خاصة", english: "Plant a special", francais: "Planter une spéciale" },
    { kind: "row", icon: "↔", darija: "مسح سطر كامل", english: "Clear a row", francais: "Effacer une ligne" },
    { kind: "move", icon: "➕", darija: "حركة زايدة", english: "+1 move", francais: "+1 coup" },
  ];
  return (
    <div className="mt-3">
      <p {...dirProps(lang)} className="text-center text-lg font-black text-[#92400E]">
        🎁 {copy(lang, "اختار المكافأة ديالك", "Choose your reward", "Choisis ta récompense")}
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {choices.map((choice) => (
          <button
            key={choice.kind}
            type="button"
            className="m3-reward-choice"
            onClick={() => {
              sound("rewardChoose");
              const next = callLogic<Top30MethodState | null>(
                "top30ChooseMissionReward", null, state, choice.kind,
              );
              onStateChange(next ?? top30ContinueAfterMission(state));
            }}
          >
            <span className="text-3xl" aria-hidden>{choice.icon}</span>
            <span {...dirProps(lang)} className="text-sm font-black leading-tight">
              {copy(lang, choice.darija, choice.english, choice.francais)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FlyingCoins({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="m3-flying-coins" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ animationDelay: `${i * 0.09}s`, left: `${42 + i * 4}%` }}>
          <CoinIcon size={22} />
        </span>
      ))}
    </div>
  );
}

function MissionCard({
  lang,
  state,
  session,
  mission,
  onStateChange,
  sound,
  onExit,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  session: Top30MatchSession;
  mission: Top30Mission;
  onStateChange: (next: Top30MethodState) => void;
  sound: (kind: Top30SoundKind) => void;
  onExit: () => void;
}) {
  const verb = verbById[mission.verbId];
  const feedback = session.missionFeedback;
  const context = mission.context ? TOP30_PHRASE_CONTEXT_LABELS[mission.context] : null;
  const growth = sessionGrowth(session);
  const mood = sessionMood(session, feedback ? feedback.known : null);
  const rewardPending = Boolean(extra(session).missionRewardPending);
  const comboCharge = str(extra(session).comboCharge);
  const chargeNotice = chargeNoticeText(lang, extra(session).comboChargeNotice);
  const meaning = promptMeaning(lang, mission);
  const promptIsArabic = ARABIC_RE.test(mission.promptFr);
  const promptText = promptIsArabic && lang !== "darija"
    ? (meaning || (verb ? meaningText(verb, lang) : mission.promptFr))
    : mission.promptFr;

  // Auto-return to the board after the celebration, unless a reward choice
  // is waiting. The button below stays as a manual path.
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    if (!feedback?.known || rewardPending) return;
    const timer = window.setTimeout(() => {
      onStateChange(top30ContinueAfterMission(stateRef.current));
    }, reducedMotion() ? 500 : 1900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback?.known, rewardPending, mission.id]);

  return (
    <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "مهمة الفعل", "Verb mission", "Mission verbe")}>
      <FlyingCoins active={Boolean(feedback?.known)} />
      <div className="m3-card m3-mission-card">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#365314] px-3 py-1 font-black text-white">
            {copy(lang, "مهمة", "Mission", "Mission")}{" "}
            {Math.min(session.missionsDone + 1, session.missionsTarget)}/{session.missionsTarget}
          </span>
          <span className="flex items-center gap-1" title={growthLabel(growth.stage, lang)}>
            <Top30GrowthPlant stage={growth.stage} size={30} />
            <span {...dirProps(lang)} className="text-xs font-black text-[#365314]">
              {growthLabel(growth.stage, lang)}
            </span>
          </span>
          <span className="flex items-center gap-1">
            {verb && (
              <button
                type="button"
                className="rounded-full"
                aria-label={copy(lang, "الصديق ديال المزرعة", "Farm friend", "Ami de la ferme")}
                onClick={() => sound("character")}
              >
                <Top30FarmAvatar verbId={verb.id} size={54} mood={mood} growthStage={growth.stage} />
              </button>
            )}
            <button
              type="button"
              className="m3-round-wood"
              aria-label={copy(lang, "اخرج من الدرس", "Exit lesson", "Quitter la leçon")}
              onClick={onExit}
            >✕</button>
          </span>
        </div>
        {session.kind === "boss" && (
          <FestivalHeader
            lang={lang}
            verbIds={session.verbIds}
            lights={num(extra(session).festivalLights, session.missionsDone)}
            mood={mood}
          />
        )}
        {(comboCharge || chargeNotice) && (
          <div className="m3-charge-meter" role="status">
            <span aria-hidden>🔥</span>
            {[0, 1, 2].map((i) => (
              <span key={i} className={comboCharge || i < session.answerCombo % 3 ? "is-on" : ""} />
            ))}
            {chargeNotice && <span {...dirProps(lang)} className="text-sm font-black">{chargeNotice}</span>}
          </div>
        )}
        <p {...dirProps(lang)} className="mt-2 text-center text-lg font-black text-[#365314]">
          {drillInstruction(lang, mission)}
        </p>
        {context && (
          <p {...dirProps(lang)} className="mt-1 text-center text-sm font-black text-[#92400E]">
            {context.icon} {copy(lang, context.darija, context.english, context.francais)}
          </p>
        )}
        {verb && (
          <div className="mt-2 text-center">
            <p {...dirProps(lang)} className="font-black text-[#92400E]">
              {friendPersonalName(verb.id, lang)}
            </p>
            <p lang="fr" className="text-2xl font-black">{verb.infinitive}</p>
            <p {...dirProps(lang)} className="font-black text-[#365314]">{meaningText(verb, lang)}</p>
          </div>
        )}
        {feedback && verb && <FriendBubble lang={lang} text={moodBubble(lang, mood, verb.id)} />}
        <p
          lang={ARABIC_RE.test(promptText) ? "ar" : "fr"}
          dir={ARABIC_RE.test(promptText) ? "rtl" : "ltr"}
          className="mt-3 text-center text-3xl font-black leading-snug break-words"
        >
          {promptText}
        </p>
        {mission.interlocutorFr && mission.promptFr !== mission.interlocutorFr && !promptIsArabic && (
          <p lang="fr" className="mt-1 text-center text-lg font-bold opacity-80">{mission.interlocutorFr}</p>
        )}
        {(mission.drill === "dialogueReply" || mission.drill === "buildPhrase") && meaning && (
          <p {...dirProps(lang)} className="mt-1 text-center font-black text-[#365314]">
            {copy(lang, "المعنى اللي خاصك تقول:", "Say this meaning:", "Dis ce sens :")} {meaning}
          </p>
        )}
        <RealAudioButton lang={lang} text={mission.answerFr} sound={sound} />
        <ObjectiveAnswer
          key={mission.id}
          lang={lang}
          item={mission}
          verb={verb}
          builtIndexes={session.builtTileIndexes}
          onBuiltChange={(indexes) => onStateChange(top30SetBuiltTiles(state, indexes))}
          feedback={feedback ? {
            known: feedback.known,
            selected: feedback.selected ?? "",
            returnsLater: feedback.returnsLater,
          } : null}
          sound={sound}
          onAnswer={(selected) => {
            const next = top30AnswerMission(state, selected);
            const known = next.matchSession?.missionFeedback?.known;
            sound(known ? "growth" : "invalid");
            if (known) window.setTimeout(() => sound("coinFly"), 220);
            onStateChange(next);
          }}
        />
        {feedback && (
          <>
            {feedback.known && (
              <p className="m3-float-score mt-2 text-center text-xl font-black text-[#92400E]">
                <CoinIcon size={16} /> +{feedback.coinsEarned} · XP +{feedback.xpEarned} · 🔥 {session.answerCombo}
              </p>
            )}
            {rewardPending ? (
              <MissionRewardChoices lang={lang} state={state} onStateChange={onStateChange} sound={sound} />
            ) : (
              <button
                type="button"
                className="m3-green-btn m3-card-action mt-3 w-full text-lg"
                onClick={() => { sound("tap"); onStateChange(top30ContinueAfterMission(state)); }}
              >
                {feedback.known
                  ? copy(lang, "كمل اللعب ▶", "Back to the board ▶", "Retour au plateau ▶")
                  : copy(lang, "جرب بجملة جديدة ▶", "Retry in a new phrase ▶", "Réessaie avec une nouvelle phrase ▶")}
              </button>
            )}
          </>
        )}
        {!feedback && rewardPending && (
          <MissionRewardChoices lang={lang} state={state} onStateChange={onStateChange} sound={sound} />
        )}
      </div>
    </div>
  );
}


/* ---------------- shop + collection (playable) ---------------- */

const POWERUP_META: Record<Top30PowerupId, {
  icon: string; darija: string; english: string; francais: string;
  descDarija: string; descEnglish: string; descFrancais: string;
}> = {
  undo: { icon: "↩", darija: "رجع حركة", english: "Undo", francais: "Annuler",
    descDarija: "رجع آخر حركة في اللوحة", descEnglish: "Take back your last board move", descFrancais: "Annule ton dernier coup" },
  hint: { icon: "💡", darija: "تلميح", english: "Hint", francais: "Indice",
    descDarija: "يوريك حركة ممكنة في اللوحة", descEnglish: "Shows one possible swap", descFrancais: "Montre un échange possible" },
  shuffle: { icon: "🔀", darija: "خلط", english: "Shuffle", francais: "Mélanger",
    descDarija: "يخلط اللوحة من جديد", descEnglish: "Shuffles the whole board", descFrancais: "Mélange tout le plateau" },
  blast: { icon: "⭐", darija: "انفجار نجمة", english: "Star blast", francais: "Explosion étoile",
    descDarija: "يفجر مربع 3×3 في اللوحة", descEnglish: "Explodes a 3×3 patch", descFrancais: "Explose un carré 3×3" },
};

interface ShopItemView {
  id: string;
  kind: string;
  price: number;
  icon: string;
  name: string;
  detail: string;
}

const SHOP_KIND_ICONS: Record<string, string> = {
  decoration: "🌸", accessory: "🎩", skin: "🎨", hint: "💡", freeze: "❄️",
};
const SHOP_ITEM_ICONS: Record<string, string> = {
  flowers: "🌸", fence: "🪵", windmill: "🌬️", barnUpgrade: "🏠",
  hintToken: "💡", streakFreeze: "❄️", hat: "🎩", scarf: "🧣", glasses: "🕶️",
  marketSkin: "🧺", bakerySkin: "🥐", parisSkin: "🗼",
};

function shopItems(lang: HelpLang): ShopItemView[] {
  const raw = logic.TOP30_SHOP_ITEMS;
  if (!Array.isArray(raw)) return [];
  return raw.map((entry) => {
    const item = asRecord(entry);
    const id = str(item.id);
    const kind = (str(item.kind) || "decoration").replace("boardSkin", "skin");
    return {
      id,
      kind,
      price: num(item.price),
      icon: str(item.icon) || SHOP_ITEM_ICONS[id] || SHOP_KIND_ICONS[kind] || "🎁",
      name: copy(lang, str(item.nameDarija), str(item.nameEnglish), str(item.nameFrancais)) || id,
      detail: copy(lang, str(item.detailDarija), str(item.detailEnglish), str(item.detailFrancais)),
    };
  }).filter((item) => item.id);
}

function ownedShopIds(state: Top30MethodState, kind: string): string[] {
  const record = extra(state);
  const list = kind === "decoration" ? state.decorations
    : kind === "accessory" ? record.accessories
      : kind === "skin" ? record.boardSkins
        : [];
  return Array.isArray(list) ? list.map(String) : [];
}

function buyShopItem(state: Top30MethodState, item: ShopItemView): Top30MethodState {
  for (const name of ["buyTop30ShopItem", "top30BuyShopItem", "top30BuyItem"]) {
    const next = callLogic<Top30MethodState | null>(name, null, state, item.id);
    if (next && next !== state) return next;
  }
  // Skin already owned: activate it even if logic has no setter yet.
  if (item.kind === "skin" && ownedShopIds(state, "skin").includes(item.id)) {
    const next = callLogic<Top30MethodState | null>("top30SetActiveBoardSkin", null, state, item.id)
      ?? callLogic<Top30MethodState | null>("top30ActivateBoardSkin", null, state, item.id);
    if (next) return next;
    return { ...state, activeBoardSkin: item.id } as Top30MethodState;
  }
  return state;
}

function nextShopUnlock(lang: HelpLang, state: Top30MethodState): { name: string; price: number; remaining: number } | null {
  const raw = callLogic<unknown>("top30NextShopUnlock", null, state);
  const record = asRecord(raw);
  const itemRecord = asRecord(record.item);
  const name = pickLang(lang, record.name ?? itemRecord.name ?? {
    darija: str(record.nameDarija) || str(itemRecord.nameDarija),
    english: str(record.nameEnglish) || str(itemRecord.nameEnglish),
    francais: str(record.nameFrancais) || str(itemRecord.nameFrancais),
  });
  const price = num(record.price, num(itemRecord.price));
  if (name && price > 0) {
    const remaining = num(record.remaining, num(record.coinsNeeded, Math.max(0, price - state.coins)));
    return { name, price, remaining };
  }
  const unowned = shopItems(lang)
    .filter((item) => !ownedShopIds(state, item.kind).includes(item.id))
    .sort((a, b) => a.price - b.price)[0];
  if (!unowned) return null;
  return { name: unowned.name, price: unowned.price, remaining: Math.max(0, unowned.price - state.coins) };
}

function ShopOverlay({
  lang,
  state,
  onStateChange,
  sound,
  onClose,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  sound: (kind: Top30SoundKind) => void;
  onClose: () => void;
}) {
  const items = shopItems(lang);
  const unlock = nextShopUnlock(lang, state);
  const activeSkin = str(extra(state).activeBoardSkin);
  const kindLabels: Record<string, [string, string, string]> = {
    decoration: ["زينة المزرعة", "Farm decorations", "Décorations"],
    accessory: ["إكسسوارات الأصدقاء", "Friend accessories", "Accessoires des amis"],
    skin: ["ألوان اللوحة", "Board skins", "Thèmes du plateau"],
    hint: ["تلميحات", "Hints", "Indices"],
    freeze: ["حماية السلسلة", "Streak freeze", "Gel de série"],
  };
  const kinds = [...new Set(items.map((item) => item.kind))];
  return (
    <div className="m3-overlay m3-overlay-fixed" role="dialog" aria-modal="true" aria-label={copy(lang, "الحانوت", "Shop", "Boutique")}>
      <div className="m3-card">
        <h4 {...dirProps(lang)} className="text-center text-2xl font-black">
          🛒 {copy(lang, "حانوت المزرعة", "Farm shop", "Boutique de la ferme")}
        </h4>
        <p className="mt-1 text-center font-black text-[#92400E]">
          <CoinIcon /> {state.coins} {copy(lang, "عملات", "coins", "pièces")}
        </p>
        {unlock && (
          <div className="m3-next-unlock">
            <p {...dirProps(lang)} className="font-black">
              🔓 {copy(lang, "اللي جاي:", "Next unlock:", "Prochain déblocage :")} {unlock.name}
            </p>
            <div className="m3-unlock-track" role="progressbar" aria-valuemin={0} aria-valuemax={unlock.price} aria-valuenow={Math.min(state.coins, unlock.price)}>
              <div style={{ width: `${Math.min(100, (state.coins / Math.max(1, unlock.price)) * 100)}%` }} />
            </div>
            <p {...dirProps(lang)} className="text-sm font-bold opacity-80">
              {unlock.remaining > 0
                ? copy(lang, `باقي ${unlock.remaining} عملات`, `${unlock.remaining} coins to go`, `Plus que ${unlock.remaining} pièces`)
                : copy(lang, "تقدر تشريها دابا!", "You can buy it now!", "Tu peux l'acheter maintenant !")}
            </p>
          </div>
        )}

        <h5 {...dirProps(lang)} className="mt-4 font-black text-[#365314]">
          ⭐ {copy(lang, "قوى اللوحة", "Board power-ups", "Bonus du plateau")}
        </h5>
        <div className="mt-2 grid gap-2">
          {(Object.keys(POWERUP_META) as Top30PowerupId[]).map((id) => {
            const meta = POWERUP_META[id];
            const price = TOP30_POWERUP_PRICES[id];
            return (
              <div key={id} className="flex items-center gap-3 rounded-2xl border-2 border-[#E7C48A] bg-[#FFF7E0] px-3 py-2">
                <span className="text-2xl" aria-hidden>{meta.icon}</span>
                <span {...dirProps(lang)} className="min-w-0 flex-1 font-black">
                  {copy(lang, meta.darija, meta.english, meta.francais)}
                  <span className="block text-sm font-bold opacity-70">
                    {copy(lang, meta.descDarija, meta.descEnglish, meta.descFrancais)}
                  </span>
                  <span className="block text-sm font-bold opacity-60">
                    {copy(lang, "عندك", "You have", "Tu as")} {state.powerups[id]}
                  </span>
                </span>
                <button
                  type="button"
                  disabled={state.coins < price}
                  className="m3-wood-btn min-h-[44px]"
                  onClick={() => { sound("coin"); onStateChange(top30BuyPowerup(state, id)); }}
                >
                  <CoinIcon size={16} /> {price}
                </button>
              </div>
            );
          })}
        </div>

        {kinds.map((kind) => (
          <div key={kind}>
            <h5 {...dirProps(lang)} className="mt-4 font-black text-[#365314]">
              {SHOP_KIND_ICONS[kind] ?? "🎁"} {copy(lang, ...(kindLabels[kind] ?? [kind, kind, kind]))}
            </h5>
            <div className="mt-2 grid gap-2">
              {items.filter((item) => item.kind === kind).map((item) => {
                const owned = ownedShopIds(state, kind).includes(item.id);
                const count = kind === "freeze" ? state.streakFreeze
                  : kind === "hint" ? state.hintTokens : owned ? 1 : 0;
                const active = kind === "skin" && activeSkin === item.id;
                return (
                  <div key={item.id} className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2 ${active ? "border-[#65A30D] bg-[#ECFCCB]" : "border-[#E7C48A] bg-[#FFF7E0]"}`}>
                    <span className="text-2xl" aria-hidden>{item.icon}</span>
                    <span {...dirProps(lang)} className="min-w-0 flex-1 font-black">
                      {item.name}
                      {item.detail && <span className="block text-sm font-bold opacity-70">{item.detail}</span>}
                      <span className="block text-sm font-bold opacity-60">
                        {active
                          ? copy(lang, "خدامة دابا ✓", "Active now ✓", "Actif ✓")
                          : owned
                            ? copy(lang, "عندك ✓", "Owned ✓", "À toi ✓")
                            : count > 0
                              ? `${copy(lang, "عندك", "You have", "Tu as")} ${count}`
                              : ""}
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={active || (owned && kind !== "skin") || (!owned && state.coins < item.price)}
                      className="m3-wood-btn min-h-[44px]"
                      onClick={() => {
                        sound(owned ? "tap" : "coin");
                        onStateChange(buyShopItem(state, item));
                      }}
                    >
                      {active
                        ? "✓"
                        : owned && kind === "skin"
                          ? copy(lang, "استعمل", "Use", "Utiliser")
                          : owned
                            ? "✓"
                            : <><CoinIcon size={16} /> {item.price}</>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <button type="button" className="m3-green-btn mt-4 w-full" onClick={onClose}>
          {copy(lang, "سد الحانوت", "Close shop", "Fermer")}
        </button>
      </div>
    </div>
  );
}

function rarityFor(index: number, lang: HelpLang): { label: string; className: string } {
  if (index >= 27) return { label: copy(lang, "أسطوري", "Legendary", "Légendaire"), className: "is-legendary" };
  if (index >= 20) return { label: copy(lang, "ملحمي", "Epic", "Épique"), className: "is-epic" };
  if (index >= 10) return { label: copy(lang, "نادر", "Rare", "Rare"), className: "is-rare" };
  return { label: copy(lang, "عادي", "Common", "Commun"), className: "is-common" };
}

function CollectionOverlay({
  lang,
  state,
  onStateChange,
  sound,
  onClose,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  sound: (kind: Top30SoundKind) => void;
  onClose: () => void;
}) {
  const harvested = new Set(state.harvestedVerbIds);
  const [selectedId, setSelectedId] = useState<string | null>(state.harvestedVerbIds[0] ?? null);
  const [jumpKey, setJumpKey] = useState(0);
  const [quickRound, setQuickRound] = useState(0);
  const [quickFeedback, setQuickFeedback] = useState<{ known: boolean; selected: string } | null>(null);
  const selectedIndex = top30Verbs.findIndex((verb) => verb.id === selectedId);
  const selected = selectedIndex >= 0 ? top30Verbs[selectedIndex] : null;
  const selectedOwned = selected ? harvested.has(selected.id) : false;
  const bestPhrase = selected ? top30PhrasesForVerb(selected.id)[0] : null;
  const quickMissions = selected
    ? callLogic<Top30Mission[]>("top30VerbMissions", [], selected, selectedIndex + 1)
      .filter((mission) => mission.choices?.length && mission.correctChoice)
    : [];
  const quick = quickMissions.length
    ? quickMissions[quickRound % quickMissions.length]
    : null;

  const answerQuick = (choice: string) => {
    if (!selected || !quick || quickFeedback) return;
    const known = hasLogic("top30IsObjectiveCorrect")
      ? callLogic<boolean>("top30IsObjectiveCorrect", choice === quick.correctChoice, quick, choice)
      : choice === quick.correctChoice;
    setQuickFeedback({ known, selected: choice });
    sound(known ? "growth" : "invalid");
    if (known) setJumpKey((key) => key + 1);
    const next = callLogic<Top30MethodState | null>(
      "top30CompleteCollectionQuick", null, state, selected.id, known, Date.now(),
    );
    if (next && next !== state) onStateChange(next);
  };

  return (
    <div className="m3-overlay m3-overlay-fixed" role="dialog" aria-modal="true" aria-label={copy(lang, "بطاقات الأفعال", "Verb cards", "Cartes de verbes")}>
      <div className="m3-card">
        <h4 {...dirProps(lang)} className="text-center text-2xl font-black">
          🃏 {copy(lang, "بطاقات الأفعال اللي جمعتي", "Your collected verb cards", "Tes cartes de verbes")}
          {" "}({state.harvestedVerbIds.length}/30)
        </h4>
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {top30Verbs.map((verb, index) => {
            const owned = harvested.has(verb.id);
            const rarity = rarityFor(index, lang);
            return (
              <li key={verb.id}>
                <button
                  type="button"
                  aria-label={`${verb.infinitive} · ${owned ? friendPersonalName(verb.id, lang) : copy(lang, "مازال ما تجمعاتش", "not collected yet", "pas encore collectée")}`}
                  aria-pressed={selectedId === verb.id}
                  className={`m3-collection-card w-full ${rarity.className} ${selectedId === verb.id ? "is-selected" : ""} ${owned ? "" : "is-missing"}`}
                  onClick={() => {
                    sound(owned ? "character" : "tap");
                    setSelectedId(verb.id);
                    setQuickFeedback(null);
                    setQuickRound(0);
                    if (owned) setJumpKey((key) => key + 1);
                  }}
                >
                  <Top30FarmAvatar verbId={verb.id} size={46} locked={!owned} mood={owned ? "happy" : "idle"} />
                  <span lang="fr" className="block truncate text-base font-black">
                    {owned ? verb.infinitive : "?"}
                  </span>
                  <span {...dirProps(lang)} className="block truncate text-[11px] font-black opacity-70">
                    {owned ? friendPersonalName(verb.id, lang) : rarity.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {selected && (
          <div className={`m3-collection-detail ${rarityFor(selectedIndex, lang).className}`}>
            <div className="flex items-center justify-center gap-3">
              <span key={jumpKey} className={selectedOwned ? "top30-friend-happy inline-block" : "inline-block"}>
                <Top30FarmAvatar
                  verbId={selected.id}
                  size={72}
                  locked={!selectedOwned}
                  mood={quickFeedback ? (quickFeedback.known ? "win" : "thirsty") : selectedOwned ? "happy" : "idle"}
                  accessory={ownedShopIds(state, "accessory")[0]}
                />
              </span>
              <div className="min-w-0 text-start">
                <p {...dirProps(lang)} className="font-black">
                  {selectedOwned ? friendPersonalName(selected.id, lang) : "???"}
                  <span className="opacity-60"> · {rarityFor(selectedIndex, lang).label}</span>
                </p>
                <p lang="fr" className="text-3xl font-black leading-none">{selected.infinitive}</p>
                <p {...dirProps(lang)} className="font-bold">{meaningText(selected, lang)}</p>
              </div>
            </div>
            {selectedOwned && bestPhrase ? (
              <>
                <p lang="fr" className="mt-2 text-center text-lg font-black leading-snug">
                  <HighlightedPhrase text={bestPhrase.fr} form={bestPhrase.form} />
                </p>
                <p {...dirProps(lang)} className="text-center font-bold opacity-80">
                  {lang === "darija" ? bestPhrase.darija : lang === "english" ? bestPhrase.english : meaningText(selected, lang)}
                </p>
                <RealAudioButton lang={lang} text={bestPhrase.fr} sound={sound} />
              </>
            ) : (
              <p {...dirProps(lang)} className="mt-2 text-center font-bold opacity-80">
                {copy(
                  lang,
                  `كمل المستوى ${selectedIndex + 1} باش تجمع هاد البطاقة.`,
                  `Finish level ${selectedIndex + 1} to collect this card.`,
                  `Termine le niveau ${selectedIndex + 1} pour collecter cette carte.`,
                )}
              </p>
            )}
            {selectedOwned && quick && (
              <div className="mt-3">
                <p {...dirProps(lang)} className="text-center font-black text-[#365314]">
                  ⚡ {copy(lang, "مهمة سريعة", "Quick mission", "Mission rapide")} · {drillInstruction(lang, quick)}
                </p>
                <p
                  lang={ARABIC_RE.test(quick.promptFr) ? "ar" : "fr"}
                  dir={ARABIC_RE.test(quick.promptFr) ? "rtl" : "ltr"}
                  className="mt-1 text-center text-2xl font-black leading-snug break-words"
                >
                  {ARABIC_RE.test(quick.promptFr) && lang !== "darija"
                    ? (promptMeaning(lang, quick) || meaningText(selected, lang))
                    : quick.promptFr}
                </p>
                <ObjectiveAnswer
                  key={`${quick.id}-${quickRound}`}
                  lang={lang}
                  item={quick}
                  verb={selected}
                  feedback={quickFeedback}
                  sound={sound}
                  onAnswer={answerQuick}
                />
                {quickFeedback && (
                  <button
                    type="button"
                    className="m3-wood-btn mt-3 min-h-[52px] w-full"
                    onClick={() => {
                      sound("tap");
                      setQuickFeedback(null);
                      setQuickRound((round) => round + 1);
                    }}
                  >
                    {copy(lang, "مهمة سريعة أخرى", "Another quick mission", "Autre mission rapide")} ▶
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        <button type="button" className="m3-green-btn mt-4 w-full" onClick={onClose}>
          {copy(lang, "سد", "Close", "Fermer")}
        </button>
      </div>
    </div>
  );
}


/* ---------------- world map (winding path per group) ---------------- */

const MAP_POSITIONS = [
  { x: 24, y: 84 }, { x: 60, y: 70 }, { x: 30, y: 55 },
  { x: 66, y: 41 }, { x: 36, y: 27 }, { x: 68, y: 12 },
] as const;

function dailyQuestView(lang: HelpLang, state: Top30MethodState) {
  const raw = callLogic<unknown>("top30DailyQuest", null, state, Date.now());
  const record = asRecord(raw);
  const title = pickLang(lang, record.title ?? record.label ?? {
    darija: str(record.titleDarija) || str(record.labelDarija),
    english: str(record.titleEnglish) || str(record.labelEnglish),
    francais: str(record.titleFrancais) || str(record.labelFrancais),
  });
  const target = Math.max(1, num(record.target, num(record.goal, 1)));
  const progress = Math.min(target, num(record.progress, num(record.current, 0)));
  const done = Boolean(record.done ?? record.completed) || progress >= target;
  const reward = num(record.rewardCoins, num(record.reward, 25));
  return {
    title: title || copy(lang, "كمل مستوى واحد اليوم", "Finish one level today", "Termine un niveau aujourd'hui"),
    progress: done ? target : progress,
    target,
    done,
    claimed: Boolean(record.claimed),
    reward,
  };
}

export function Top30LevelSelect({
  lang,
  state,
  onStateChange,
  onOpenLevel,
  onOpenReview,
  onOpenCv,
  onOpenReference,
  dailyBonusCoins,
  appXp,
  appStreakDays,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  onOpenLevel: (nodeId: string) => void;
  onOpenReview: () => void;
  onOpenCv: () => void;
  onOpenReference: () => void;
  dailyBonusCoins?: number;
  appXp?: number;
  appStreakDays?: number;
}) {
  const counts = top30MethodCounts(state);
  const currentIndex = top30CurrentNodeIndex(state);
  const currentGroup = TOP30_LEVEL_NODES[currentIndex]?.groupIndex ?? 0;
  const [group, setGroup] = useState(currentGroup);
  const [shopOpen, setShopOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [previewNodeId, setPreviewNodeId] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [seedLocal, setSeedLocal] = useState<"idle" | "planted" | "revealed">("idle");
  const [seedMessage, setSeedMessage] = useState("");
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);
  useEffect(() => { setMuted(loadTop30SoundMuted()); }, []);
  const sound = (kind: Top30SoundKind) => playTop30Sound(kind, muted);
  useFarmAmbience(muted);
  const wilting = new Set(top30WiltingVerbIds(state));
  const dueIds = top30DueVerbIds(state);
  const reviewCount = new Set([...dueIds, ...wilting]).size;
  const zone = TOP30_GROUPS[group];
  const nodes = TOP30_LEVEL_NODES.filter((node) => node.groupIndex === group);
  const resume = state.matchSession
    && state.matchSession.phase !== "won" && state.matchSession.phase !== "lost"
    ? state.matchSession : null;
  const quest = dailyQuestView(lang, state);
  const unlock = nextShopUnlock(lang, state);
  const stateRecord = extra(state);
  const todayKey = callLogic<string>("top30LocalDayKey", "", Date.now());
  const seedDay = str(stateRecord.mysterySeedDay);
  const seedPlanted = seedLocal !== "idle" || Boolean(stateRecord.mysterySeedPlanted)
    || (todayKey ? seedDay === todayKey : Boolean(seedDay));
  const seedRevealed = seedLocal === "revealed" || Boolean(stateRecord.mysterySeedRevealed)
    || (todayKey !== "" && str(stateRecord.mysterySeedRevealedDay) === todayKey);
  const seedReward = pickLang(lang, stateRecord.mysterySeedReward);
  const decorations = ownedShopIds(state, "decoration");
  const accessories = ownedShopIds(state, "accessory");
  const activeSkin = str(stateRecord.activeBoardSkin);
  const previewNode = previewNodeId ? top30LevelNode(previewNodeId) : null;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveTop30SoundMuted(next);
    if (!next) { playTop30Sound("tap", false); startTop30Ambience(false); }
  };

  const plantSeed = () => {
    sound("mystery");
    const next = callLogic<Top30MethodState | null>("top30PlantMysterySeed", null, state, Date.now())
      ?? callLogic<Top30MethodState | null>("top30PlantMysterySeed", null, state);
    if (next && next !== state) onStateChange(next);
    setSeedLocal("planted");
  };
  const revealSeed = () => {
    const next = callLogic<Top30MethodState | null>("top30RevealMysterySeed", null, state, Date.now());
    if (next && next !== state) {
      sound("chestReveal");
      onStateChange(next);
      setSeedLocal("revealed");
      setSeedMessage("");
    } else if (!hasLogic("top30RevealMysterySeed")) {
      sound("chestReveal");
      setSeedLocal("revealed");
    } else {
      sound("invalid");
      setSeedMessage(copy(
        lang,
        "جاوب صحيح في مهمة اليوم أولا، من بعد حل الزريعة",
        "Answer a mission correctly today first, then reveal the seed",
        "Réponds juste à une mission aujourd'hui, puis révèle la graine",
      ));
    }
  };

  return (
    <div className="m3-shell m3-level-select" aria-label={copy(lang, "اختار المستوى", "Select level", "Choisir le niveau")}>
      <div className="m3-level-inner relative z-10 px-3 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-7">
        <div className="m3-banner-wrap">
          <span className="m3-banner-post" aria-hidden />
          <div className="m3-banner">
            <h3 {...dirProps(lang)} className="text-3xl font-black leading-tight">
              {copy(lang, "خريطة المزرعة", "Farm Map", "Carte de la ferme")}
            </h3>
            <p {...dirProps(lang)} className="mt-0.5 text-sm font-bold text-[#ECFCCB]">
              {copy(
                lang,
                "ثلاثين فعل، جمل من الحياة اليومية",
                "30 verbs · daily-life phrases",
                "30 verbes · phrases du quotidien",
              )}
            </p>
          </div>
          <span className="m3-banner-post" aria-hidden />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="m3-chip"><CoinIcon /> {state.coins}</span>
          <span className="m3-chip">★ {counts.stars}/{TOP30_LEVEL_NODES.length * 3}</span>
          <span className="m3-chip">XP {appXp ?? state.totalXp}</span>
          <span className="m3-chip">
            ☀ {appStreakDays ?? state.streakDays} {copy(lang, "أيام", "days", "jours")}
          </span>
          {state.streakFreeze > 0 && <span className="m3-chip">❄️ {state.streakFreeze}</span>}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={copy(lang, muted ? "شعل الصوت" : "سكت الصوت", muted ? "Unmute" : "Mute", muted ? "Activer le son" : "Couper le son")}
            aria-pressed={muted}
            className="m3-chip min-h-[44px]"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>

        {dailyBonusCoins ? (
          <p {...dirProps(lang)} role="status" className="mx-auto mt-3 w-fit rounded-full bg-[#FEF3C7] px-4 py-1.5 font-black text-[#92400E]">
            {copy(
              lang,
              `حصاد اليوم: +${dailyBonusCoins} عملات`,
              `Daily harvest: +${dailyBonusCoins} coins`,
              `Récolte du jour : +${dailyBonusCoins} pièces`,
            )}
          </p>
        ) : null}

        <button
          type="button"
          className="m3-green-btn mt-3 w-full text-lg"
          onClick={() => {
            sound("tap");
            if (!resume && reviewCount > 0) onOpenReview();
            else onOpenLevel(resume?.nodeId ?? TOP30_LEVEL_NODES[currentIndex].id);
          }}
        >
          ▶ {resume
            ? copy(lang, "كمل منين وقفتي", "Continue where you stopped", "Continuer où tu t'es arrêté")
            : reviewCount > 0
              ? copy(lang, `مراجعة اليوم أولا (${reviewCount})`, `Today's review first (${reviewCount})`, `Révision du jour d'abord (${reviewCount})`)
              : copy(lang, "كمل المستوى الحالي", "Continue current level", "Continuer le niveau actuel")}
        </button>

        <div className="m3-zone-tabs" role="tablist" aria-label={copy(lang, "مناطق المزرعة", "Farm zones", "Zones de la ferme")}>
          {TOP30_GROUPS.map((item) => (
            <button
              key={item.index}
              type="button"
              role="tab"
              aria-selected={group === item.index}
              className={`m3-zone-tab ${group === item.index ? "is-on" : ""}`}
              onClick={() => { sound("tap"); setGroup(item.index); }}
            >
              <span className="m3-zone-dot" style={{ background: item.color }} aria-hidden />
              {item.index + 1}
            </button>
          ))}
        </div>
        <p {...dirProps(lang)} className="mt-1 text-center font-black text-[#FEF9C3]" style={{ textShadow: "0 1px 2px rgb(0 0 0 / .6)" }}>
          {copy(lang, zone.zoneDarija, zone.zoneEnglish, zone.zoneFrancais)}
          <span className="opacity-80"> · {copy(lang, "اسحب باش تبدل المنطقة", "swipe to change zone", "glisse pour changer de zone")}</span>
        </p>

        <div
          className="m3-map"
          style={{ background: `linear-gradient(180deg, ${zone.sky}, ${zone.ground} 55%, ${zone.color})` }}
          onPointerDown={(event) => { swipeRef.current = { x: event.clientX, y: event.clientY }; }}
          onPointerUp={(event) => {
            const start = swipeRef.current;
            swipeRef.current = null;
            if (!start) return;
            const dx = event.clientX - start.x;
            if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
              suppressClickRef.current = true;
              window.setTimeout(() => { suppressClickRef.current = false; }, 120);
              sound("tap");
              setGroup((current) => Math.max(0, Math.min(TOP30_GROUPS.length - 1, current + (dx < 0 ? 1 : -1))));
            }
          }}
        >
          <svg className="m3-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polyline
              points={MAP_POSITIONS.map((pos) => `${pos.x},${pos.y}`).join(" ")}
              fill="none"
              stroke="#FFFBEB"
              strokeWidth="2.6"
              strokeDasharray="4 3"
              strokeLinecap="round"
              opacity=".9"
            />
          </svg>
          {(decorations.length > 0 || accessories.length > 0 || activeSkin) && (
            <div className="m3-map-decor" aria-label={copy(lang, "زينة المزرعة", "Farm decorations", "Décorations")}>
              {decorations.map((id) => (
                <span key={id} className={id.includes("windmill") ? "m3-windmill" : ""} aria-hidden>
                  {SHOP_ITEM_ICONS[id] ?? "🌸"}
                </span>
              ))}
              {accessories.map((id) => <span key={id} aria-hidden>🎩</span>)}
              {activeSkin && <span aria-hidden>🎨</span>}
            </div>
          )}
          {nodes.map((node, index) => {
            const pos = MAP_POSITIONS[index];
            const locked = node.nodeIndex > state.unlockedNode;
            const stars = state.levelStars[node.id] ?? 0;
            const completed = stars > 0;
            const isCurrent = node.nodeIndex === currentIndex && !locked;
            const verb = node.verbId ? verbById[node.verbId] : null;
            const needsWater = verb ? wilting.has(verb.id) || state.reviewVerbIds.includes(verb.id) : false;
            const label = node.kind === "boss"
              ? copy(lang, `مهرجان الحصاد ${node.groupIndex + 1}`, `Harvest festival ${node.groupIndex + 1}`, `Fête de récolte ${node.groupIndex + 1}`)
              : `${copy(lang, "المستوى", "Level", "Niveau")} ${node.levelNumber} · ${verb?.infinitive ?? ""}`;
            return (
              <div
                key={node.id}
                className="m3-map-node"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <button
                  type="button"
                  aria-label={locked ? `${label} · ${copy(lang, "مسدود، اضغط باش تشوف علاش", "locked, tap to see why", "verrouillé, touche pour voir pourquoi")}` : label}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    if (locked) { sound("tap"); setPreviewNodeId(node.id); return; }
                    sound("unlock"); onOpenLevel(node.id);
                  }}
                  className={`m3-wood-tile m3-map-tile ${locked ? "is-locked" : ""} ${node.kind === "boss" ? "is-boss" : ""} ${isCurrent ? "is-current" : ""} ${needsWater && !locked ? "is-wilting" : ""}`}
                >
                  <span className="m3-level-stars" aria-hidden>
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={i === 1 ? "mid" : ""}>
                        <StarIcon filled={stars > i} size={i === 1 ? 24 : 19} />
                      </span>
                    ))}
                  </span>
                  {locked ? (
                    node.kind === "boss"
                      ? <span className="m3-map-barn" aria-hidden>🏠<LockIcon /></span>
                      : <LockIcon />
                  ) : node.kind === "boss" ? (
                    <span className="m3-map-barn" aria-hidden>🏠<span className="m3-chest"><ChestIcon size={34} /></span></span>
                  ) : completed && verb ? (
                    <Top30FarmAvatar
                      verbId={verb.id}
                      size={52}
                      mood={needsWater ? "thirsty" : "happy"}
                      wilting={needsWater}
                      accessory={accessories[0]}
                    />
                  ) : (
                    <span className="m3-level-number text-4xl font-black leading-none" style={{ textShadow: "0 3px 0 rgb(69 26 3 / .8)" }}>
                      {node.levelNumber}
                    </span>
                  )}
                  {needsWater && !locked && (
                    <span className="absolute -right-1 -top-2 text-lg" aria-hidden>💧</span>
                  )}
                </button>
                <p className="m3-map-label">
                  {verb ? (
                    <>
                      <span lang="fr" className="font-black">{verb.infinitive}</span>
                      <span {...dirProps(lang)} className="block truncate text-[11px] font-bold opacity-90">
                        {friendPersonalName(verb.id, lang)}
                      </span>
                    </>
                  ) : (
                    <span {...dirProps(lang)} className="font-black">
                      {copy(lang, "مهرجان: محادثة", "Festival: scenario", "Fête : scénario")}
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>

        <div className="m3-daily-grid">
          <div className="m3-daily-card">
            <p {...dirProps(lang)} className="font-black">
              📜 {copy(lang, "مهمة اليوم", "Daily quest", "Quête du jour")}
              {quest.done ? " ✓" : ""}
            </p>
            <p {...dirProps(lang)} className="text-sm font-bold opacity-90">{quest.title}</p>
            <div className="m3-unlock-track" role="progressbar" aria-valuemin={0} aria-valuemax={quest.target} aria-valuenow={quest.progress}>
              <div style={{ width: `${(quest.progress / quest.target) * 100}%` }} />
            </div>
            <p className="text-sm font-black">
              {quest.progress}/{quest.target}
              {quest.reward > 0 ? <> · <CoinIcon size={14} /> +{quest.reward}</> : null}
              {quest.claimed ? " ✓" : ""}
            </p>
            {quest.done && !quest.claimed && (
              <button
                type="button"
                className="m3-wood-btn mt-1 min-h-[44px] w-full"
                onClick={() => {
                  sound("coinFly");
                  const next = callLogic<Top30MethodState | null>("top30ClaimDailyQuest", null, state, Date.now());
                  if (next && next !== state) onStateChange(next);
                }}
              >
                {copy(lang, "خود المكافأة", "Claim reward", "Réclamer")}
              </button>
            )}
          </div>
          <div className="m3-daily-card">
            <p {...dirProps(lang)} className="font-black">
              🌱 {copy(lang, "زريعة غامضة", "Mystery seed", "Graine mystère")}
            </p>
            <div className="flex items-center gap-2">
              <Top30GrowthPlant stage={seedRevealed ? 3 : seedPlanted ? 1 : 0} size={40} />
              <p {...dirProps(lang)} className="min-w-0 flex-1 text-sm font-bold opacity-90">
                {seedMessage || (seedRevealed
                  ? seedReward || copy(lang, "نبتات وردة! المفاجأة ديال اليوم وصلات 🌸", "It bloomed! Today's surprise is here 🌸", "Elle a fleuri ! La surprise du jour est là 🌸")
                  : seedPlanted
                    ? copy(lang, "مزروعة… اضغط باش تشوف شنو غادي تنبت", "Planted… tap to reveal what grows", "Plantée… touche pour révéler")
                    : copy(lang, "ازرع زريعة اليوم وشوف المفاجأة", "Plant today's seed for a surprise", "Plante la graine du jour"))}
              </p>
            </div>
            {!seedRevealed && (
              <button
                type="button"
                className="m3-wood-btn mt-1 min-h-[44px] w-full"
                onClick={seedPlanted ? revealSeed : plantSeed}
              >
                {seedPlanted
                  ? copy(lang, "شوف شنو نبت", "Reveal it", "Révéler")
                  : copy(lang, "ازرعها", "Plant it", "Planter")}
              </button>
            )}
          </div>
          {unlock && (
            <button type="button" className="m3-daily-card text-start" onClick={() => { sound("shop"); setShopOpen(true); }}>
              <p {...dirProps(lang)} className="font-black">
                🔓 {copy(lang, "اللي جاي في الحانوت", "Next in the shop", "Prochain à la boutique")}
              </p>
              <p {...dirProps(lang)} className="text-sm font-bold opacity-90">{unlock.name}</p>
              <div className="m3-unlock-track" role="progressbar" aria-valuemin={0} aria-valuemax={unlock.price} aria-valuenow={Math.min(state.coins, unlock.price)}>
                <div style={{ width: `${Math.min(100, (state.coins / Math.max(1, unlock.price)) * 100)}%` }} />
              </div>
              <p className="text-sm font-black">
                <CoinIcon size={14} /> {Math.min(state.coins, unlock.price)}/{unlock.price}
              </p>
            </button>
          )}
        </div>

        <div className="m3-level-actions mt-3 flex flex-wrap justify-center gap-2">
          {reviewCount > 0 && (
            <button type="button" className="m3-wood-btn" onClick={() => { sound("water"); onOpenReview(); }}>
              💧 {copy(lang, `سقي المراجعة (${reviewCount})`, `Watering review (${reviewCount})`, `Arrosage (${reviewCount})`)}
            </button>
          )}
          <button type="button" className="m3-wood-btn" onClick={() => { sound("shop"); setShopOpen(true); }}>
            🛒 {copy(lang, "الحانوت", "Shop", "Boutique")}
          </button>
          <button type="button" className="m3-wood-btn" onClick={() => { sound("bonus"); setCollectionOpen(true); }}>
            🃏 {copy(lang, `بطاقاتي (${state.harvestedVerbIds.length})`, `My cards (${state.harvestedVerbIds.length})`, `Mes cartes (${state.harvestedVerbIds.length})`)}
          </button>
          <button type="button" className="m3-wood-btn" onClick={() => { sound("tap"); onOpenCv(); }}>
            {copy(lang, "نهضر على السيرة الذاتية", "Talk about my CV", "Parler de mon CV")}
          </button>
          <button type="button" className="m3-wood-btn" onClick={() => { sound("tap"); onOpenReference(); }}>
            {copy(lang, "مرجع", "Reference", "Référence")}
          </button>
        </div>
      </div>

      {collectionOpen && (
        <CollectionOverlay
          lang={lang}
          state={state}
          onStateChange={onStateChange}
          sound={sound}
          onClose={() => setCollectionOpen(false)}
        />
      )}

      {previewNode && (
        <div className="m3-overlay m3-overlay-fixed" role="dialog" aria-modal="true" aria-label={copy(lang, "معاينة المستوى المسدود", "Locked level preview", "Aperçu du niveau verrouillé")}>
          <div className="m3-card text-center">
            {previewNode.kind === "boss" ? (
              <>
                <span className="m3-chest"><ChestIcon size={64} /></span>
                <h4 {...dirProps(lang)} className="mt-2 text-2xl font-black">
                  🎉 {copy(lang, top30ScenarioForGroup(previewNode.groupIndex).titleDarija, top30ScenarioForGroup(previewNode.groupIndex).titleEnglish, top30ScenarioForGroup(previewNode.groupIndex).titleFrancais)}
                </h4>
                <div className="mt-2 flex items-end justify-center gap-1" aria-hidden>
                  {previewNode.verbIds.map((verbId) => (
                    <Top30FarmAvatar key={verbId} verbId={verbId} size={44} locked />
                  ))}
                </div>
                <p {...dirProps(lang)} className="mt-2 font-bold opacity-80">
                  {copy(
                    lang,
                    "محادثة من الحياة اليومية بعشرة أجوبة، كتستعمل الأفعال الخمسة كاملين. باش تحلها: كمل المستويات اللي قبلها.",
                    "A real-life conversation with 10 replies using all five verbs. To unlock: finish the levels before it.",
                    "Une conversation réelle en 10 réponses avec les cinq verbes. Pour débloquer : termine les niveaux d'avant.",
                  )}
                </p>
                <p lang="fr" className="mt-2 font-black">
                  {top30ScenarioForGroup(previewNode.groupIndex).lines[0]?.promptFr}
                </p>
              </>
            ) : previewNode.verbId && verbById[previewNode.verbId] ? (
              <>
                <Top30FarmAvatar verbId={previewNode.verbId} size={84} locked />
                <h4 lang="fr" className="mt-1 text-3xl font-black">{verbById[previewNode.verbId].infinitive}</h4>
                <p {...dirProps(lang)} className="font-bold">{meaningText(verbById[previewNode.verbId], lang)}</p>
                <FriendBubble lang={lang} text={stakesLine(previewNode.verbId, lang)} />
                <p {...dirProps(lang)} className="mt-2 font-bold opacity-80">
                  {copy(lang, "كمل المستوى اللي قبلو باش تحلو.", "Finish the level before it to unlock.", "Termine le niveau d'avant pour débloquer.")}
                </p>
              </>
            ) : null}
            <button type="button" className="m3-green-btn mt-4 w-full" onClick={() => setPreviewNodeId(null)}>
              {copy(lang, "فهمت", "Got it", "Compris")}
            </button>
          </div>
        </div>
      )}

      {shopOpen && (
        <ShopOverlay
          lang={lang}
          state={state}
          onStateChange={onStateChange}
          sound={sound}
          onClose={() => setShopOpen(false)}
        />
      )}
    </div>
  );
}


/* ---------------- board game ---------------- */

const EVENT_BADGES: Record<string, string> = {
  gift: "🎁", rain: "🌧️", bee: "🐝", mole: "🦡", bonus: "🎁",
};

function starThresholds(session: Top30MatchSession): number[] {
  const raw = callLogic<unknown>("top30StarThresholds", null, session);
  if (Array.isArray(raw) && raw.length) {
    const values = raw.map((entry) => (typeof entry === "number" ? entry : num(asRecord(entry).score, num(asRecord(entry).threshold)))).filter((value) => value > 0);
    if (values.length) return values.slice(0, 3);
  }
  const record = asRecord(raw);
  const fromRecord = [num(record.one), num(record.two), num(record.three)].filter((value) => value > 0);
  if (fromRecord.length) return fromRecord;
  return [
    Math.round(session.targetScore * 0.6),
    Math.round(session.targetScore * 0.85),
    session.targetScore,
  ];
}

function chestChoiceView(lang: HelpLang, entry: unknown, index: number): { icon: string; label: string } {
  const record = asRecord(entry);
  const kind = str(record.kind) || str(record.type) || str(record.id);
  const coins = num(record.coins);
  const powerup = str(record.powerup);
  if (coins > 0 || powerup) {
    const powerupLabel = powerup
      ? ` + ${copy(lang, POWERUP_META[powerup as Top30PowerupId]?.darija ?? powerup, POWERUP_META[powerup as Top30PowerupId]?.english ?? powerup, POWERUP_META[powerup as Top30PowerupId]?.francais ?? powerup)}`
      : "";
    return {
      icon: powerup === "blast" ? "⭐" : powerup ? "🎁" : "🪙",
      label: `+${coins} ${copy(lang, "عملات", "coins", "pièces")}${powerupLabel}`,
    };
  }
  const label = pickLang(lang, record.label ?? {
    darija: str(record.labelDarija), english: str(record.labelEnglish), francais: str(record.labelFrancais),
  });
  if (label && lang === "darija") return { icon: str(record.icon) || "🎁", label };
  if (kind.includes("move")) return { icon: "➕", label: copy(lang, "حركات زايدة", "Extra moves", "Coups en plus") };
  if (kind.includes("power") || kind.includes("blast") || kind.includes("hint") || kind.includes("shuffle") || kind.includes("undo")) {
    return { icon: "⭐", label: copy(lang, "قوة زايدة", "Power-up", "Bonus") };
  }
  if (kind.includes("skin") || kind.includes("decoration") || kind.includes("accessory")) {
    return { icon: "🎨", label: copy(lang, "زينة جديدة", "New decoration", "Nouvelle décoration") };
  }
  return { icon: "🎁", label: `${copy(lang, "هدية", "Gift", "Cadeau")} ${index + 1}` };
}

export function Top30MatchGame({
  lang,
  state,
  onStateChange,
  onVerbResult,
  onBack,
  onOpenLevel,
  onXpEarned,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onXpEarned?: (xp: number) => void;
  onBack: () => void;
  onOpenLevel: (nodeId: string) => void;
}) {
  const session = state.matchSession;
  const [displayBoard, setDisplayBoard] = useState<Top30Tile[][] | null>(session?.board ?? null);
  const [selected, setSelectedState] = useState<Top30Pos | null>(session?.selectedPos ?? null);
  const [clearing, setClearing] = useState<Set<string>>(new Set());
  const [newIds, setNewIds] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [chestInfo, setChestInfo] = useState(false);
  const [blastArmed, setBlastArmed] = useState(false);
  const [comboText, setComboText] = useState<{ id: number; text: string } | null>(null);
  const [floatReward, setFloatReward] = useState<{ id: number; text: string } | null>(null);
  const [boardMessage, setBoardMessage] = useState<{ id: number; text: string } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [charge, setCharge] = useState(false);
  const [shake, setShake] = useState(false);
  const [muted, setMuted] = useState(false);
  const [chestRevealedLocal, setChestRevealedLocal] = useState(false);
  const dragRef = useRef<{ pos: Top30Pos; x: number; y: number; swiped: boolean } | null>(null);
  const busyRef = useRef(false);
  const bufferedRef = useRef<{ a: Top30Pos; b: Top30Pos } | null>(null);
  const bufferedSelectedRef = useRef<Top30Pos | null>(null);
  const reportedRef = useRef<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const popupTimers = useRef<number[]>([]);

  useEffect(() => { setMuted(loadTop30SoundMuted()); }, []);
  const sound = (kind: Top30SoundKind) => playTop30Sound(kind, muted);
  const soundRef = useRef(sound);
  soundRef.current = sound;
  useFarmAmbience(muted);

  useEffect(() => () => {
    popupTimers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  // Popups clear themselves by id so stale text never lingers.
  const showCombo = (text: string, ms = 1100) => {
    const id = Date.now() + Math.random();
    setComboText({ id, text });
    popupTimers.current.push(window.setTimeout(() => {
      setComboText((current) => (current?.id === id ? null : current));
    }, ms));
  };
  const showFloat = (text: string, ms = 1400) => {
    const id = Date.now() + Math.random();
    setFloatReward({ id, text });
    popupTimers.current.push(window.setTimeout(() => {
      setFloatReward((current) => (current?.id === id ? null : current));
    }, ms));
  };
  const showMessage = (text: string, ms = 1600) => {
    const id = Date.now() + Math.random();
    setBoardMessage({ id, text });
    popupTimers.current.push(window.setTimeout(() => {
      setBoardMessage((current) => (current?.id === id ? null : current));
    }, ms));
  };

  // The board owns one phone viewport: lock page scroll behind the fixed
  // game screen so swipes/HUD touches never drag the app page underneath.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
    };
  }, []);

  useEffect(() => {
    if (!busyRef.current && session) setDisplayBoard(session.board);
  }, [session?.board]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!session || (session.phase !== "won" && session.phase !== "lost")) return;
    const key = `${session.nodeId}-${session.startedAt}-${session.phase}`;
    if (reportedRef.current === key) return;
    reportedRef.current = key;
    for (const verbId of session.verbIds) {
      onVerbResult(verbId, session.phase === "won" && session.missionWrong <= 2);
    }
    if (session.phase === "won" && session.xpEarned > 0) onXpEarned?.(session.xpEarned);
    if (session.phase === "won") {
      soundRef.current("win");
      window.setTimeout(() => soundRef.current("coinFly"), 350);
    } else {
      soundRef.current("lose");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.phase, session?.nodeId, session?.startedAt]);

  // Phrase-tile bonus + combo-charge notices float as they land.
  const lastPhraseBonusKey = session ? JSON.stringify(extra(session).lastPhraseBonus ?? null) : "null";
  const seenPhraseBonus = useRef<string | null>(null);
  useEffect(() => {
    if (seenPhraseBonus.current === null) { seenPhraseBonus.current = lastPhraseBonusKey; return; }
    if (seenPhraseBonus.current === lastPhraseBonusKey) return;
    seenPhraseBonus.current = lastPhraseBonusKey;
    const bonus = asRecord(extra(stateRef.current.matchSession).lastPhraseBonus);
    const phrase = str(bonus.phraseFr) || str(bonus.fr) || str(bonus.phrase);
    const coins = num(bonus.coins, num(bonus.bonus));
    if (phrase || coins > 0) {
      showFloat(`💬 ${phrase}${coins > 0 ? ` · +${coins} 🪙` : ""}`, 2200);
      soundRef.current("phrase");
    }
  }, [lastPhraseBonusKey]);

  const chargeNoticeKey = session ? JSON.stringify(extra(session).comboChargeNotice ?? null) : "null";
  const seenChargeNotice = useRef<string | null>(null);
  useEffect(() => {
    if (seenChargeNotice.current === null) { seenChargeNotice.current = chargeNoticeKey; return; }
    if (seenChargeNotice.current === chargeNoticeKey) return;
    seenChargeNotice.current = chargeNoticeKey;
    const notice = chargeNoticeText(lang, extra(stateRef.current.matchSession).comboChargeNotice);
    if (notice) {
      showCombo(`🔥 ${notice}`, 1400);
      soundRef.current("comboCharge");
    }
  }, [chargeNoticeKey, lang]);

  const setSelected = (pos: Top30Pos | null) => {
    setSelectedState(pos);
    if (stateRef.current.matchSession) {
      onStateChange(top30SetSelectedPos(stateRef.current, pos));
    }
  };

  useEffect(() => {
    document.querySelectorAll(".m3-card").forEach((el) => { el.scrollTop = 0; });
  }, [session?.teachIndex, session?.missionIndex, session?.phase]);

  const coinsCountUp = useCountUp(session?.coinsEarned ?? 0, session?.phase === "won");
  const xpCountUp = useCountUp(session?.xpEarned ?? 0, session?.phase === "won");

  if (!session) {
    return (
      <div className="m3-game-screen">
        <div className="m3-shell m3-shell--game">
          <div className="relative z-10 px-6 py-16 text-center">
            <p {...dirProps(lang)} className="text-2xl font-black">
              {copy(lang, "ما كاين حتى لعبة دابا", "No game in progress", "Aucune partie en cours")}
            </p>
            <button type="button" className="m3-green-btn mt-5" onClick={onBack}>
              {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const board = displayBoard ?? session.board;
  const node = top30LevelNode(session.nodeId);
  const mainVerb = session.verbIds[0] ? verbById[session.verbIds[0]] : null;
  const mission = top30CurrentMission(state);
  const sessionRecord = extra(session);
  const growth = sessionGrowth(session);
  const mood = sessionMood(session);
  const goalProgress = Math.min(
    1,
    (top30CollectedTarget(session) / session.targetCount + session.score / session.targetScore) / 2,
  );
  const nextNodeId = top30NextNodeId(state);
  const comboCharge = str(sessionRecord.comboCharge);
  const eventKind = str(sessionRecord.eventKind);
  const eventMovesLeft = num(sessionRecord.eventMovesLeft, 0);
  const festivalLights = num(sessionRecord.festivalLights, session.missionsDone);
  const rewardPending = Boolean(sessionRecord.missionRewardPending);
  const nearWin = session.phase === "board" && session.movesLeft <= 3 && session.movesLeft > 0;
  const activeSkin = str(extra(state).activeBoardSkin).replace(/[^a-z0-9-]/gi, "");
  const accessory = ownedShopIds(state, "accessory")[0];
  const thresholds = starThresholds(session);
  const chestChoices = Array.isArray(sessionRecord.chestChoices) ? sessionRecord.chestChoices : [];
  const chestRevealed = chestRevealedLocal
    || (Array.isArray(sessionRecord.chestRevealed) && sessionRecord.chestRevealed.length > 0);
  const bonusCascadeMoves = num(sessionRecord.bonusCascadeMoves, 0);
  const replayGoal = pickLang(lang, sessionRecord.replayGoal);
  const replayGoalDone = Boolean(sessionRecord.replayGoalDone);

  const animateSteps = async (steps: Top30CascadeStep[], startBoard: Top30Tile[][]) => {
    const fast = reducedMotion();
    let previousIds = new Set(startBoard.flat().map((tile) => tile.id));
    for (const step of steps) {
      const stepRecord = extra(step);
      const created = (Array.isArray(stepRecord.createdSpecials)
        ? stepRecord.createdSpecials
        : step.createdSpecial ? [step.createdSpecial] : []) as unknown[];
      const clearedRecords = step.cleared.map((item) => extra(item));
      const phraseCleared = clearedRecords.find((item) => str(item.phraseFr) || str(item.phraseForm));
      const eventCleared = clearedRecords.find((item) => str(item.event));
      const specialsCleared = step.cleared.filter((item) => item.special).length;
      const rows = new Set(step.cleared.map((item) => item.pos.row));
      const cols = new Set(step.cleared.map((item) => item.pos.col));
      setClearing(new Set(step.cleared.map((item) => top30PosKey(item.pos))));
      if (specialsCleared >= 2) {
        showCombo("💥 Special + Special!", 1300);
        sound("special");
        setCelebrate(true);
        window.setTimeout(() => setCelebrate(false), 650);
        top30Haptic([24, 40, 24], muted);
      } else if (created.length > 0) {
        const special = str(asRecord(created[0]).special);
        showCombo(special === "rainbow" ? "🌈 Rainbow!" : special === "bomb" ? "💣 Bomb!" : "⭐ Special!", 1200);
        sound("specialCreate");
        setCelebrate(true);
        window.setTimeout(() => setCelebrate(false), 650);
        top30Haptic([18, 30, 18], muted);
      } else if (rows.size >= 3 && cols.size >= 3 && step.cleared.length >= 5) {
        showCombo("✨ L/T Blast!", 1200);
        sound("special");
        setCelebrate(true);
        window.setTimeout(() => setCelebrate(false), 650);
      } else if (step.cleared.length >= 5) {
        showCombo(copy(lang, "🌈 خمسة! رائع", "🌈 Match 5!", "🌈 Cinq alignés !"), 1200);
        sound("special");
        setCelebrate(true);
        window.setTimeout(() => setCelebrate(false), 650);
      } else if (step.cleared.length === 4) {
        showCombo(copy(lang, "⭐ أربعة!", "⭐ Match 4!", "⭐ Quatre alignés !"), 1100);
        sound("specialCreate");
      } else if (step.combo >= 2) {
        showCombo(`🔥 Combo ×${step.combo}!`);
        sound("cascade");
        top30Haptic([18, 30, 18], muted);
      } else {
        sound("pop");
        top30Haptic(12, muted);
      }
      if (phraseCleared) {
        const phrase = str(phraseCleared.phraseFr) || str(phraseCleared.phraseForm);
        showFloat(`💬 ${phrase}`, 2000);
        sound("phrase");
      } else if (eventCleared) {
        showFloat(`${EVENT_BADGES[str(eventCleared.event)] ?? "🎁"} ${copy(lang, "حدث خاص!", "Special event!", "Événement spécial !")}`, 1600);
        sound("event");
      } else {
        showFloat(`+${step.cleared.length * 10} ★`, 900);
      }
      await sleep(fast ? 30 : 200);
      const fresh = new Set(
        step.boardAfter.flat().map((tile) => tile.id).filter((id) => !previousIds.has(id)),
      );
      setNewIds(fresh);
      setClearing(new Set());
      setDisplayBoard(step.boardAfter);
      previousIds = new Set(step.boardAfter.flat().map((tile) => tile.id));
      await sleep(fast ? 30 : 220);
      setNewIds(new Set());
    }
  };

  const drainBuffer = () => {
    const buffered = bufferedRef.current;
    bufferedRef.current = null;
    bufferedSelectedRef.current = null;
    if (!buffered) return;
    if (stateRef.current.matchSession?.phase !== "board") return;
    window.setTimeout(() => { void playSwap(buffered.a, buffered.b); }, 40);
  };

  const playSwap = async (a: Top30Pos, b: Top30Pos) => {
    const currentState = stateRef.current;
    const currentSession = currentState.matchSession;
    if (!currentSession || currentSession.phase !== "board") return;
    if (busyRef.current) {
      // Input buffering: queue the next swipe during the final cascade.
      bufferedRef.current = { a, b };
      showMessage(copy(lang, "تسجلت الحركة الجاية ⏳", "Next move queued ⏳", "Coup suivant en file ⏳"), 900);
      return;
    }
    const tileA = currentSession.board[a.row]?.[a.col];
    const tileB = currentSession.board[b.row]?.[b.col];
    const outcome = top30PlaySwap(currentState, a, b);
    setSelectedState(null);
    if (!outcome.valid) {
      busyRef.current = true;
      setBusy(true);
      if (outcome.swappedBoard) {
        setDisplayBoard(outcome.swappedBoard);
        sound("swap");
        await sleep(reducedMotion() ? 30 : 150);
        setDisplayBoard(currentSession.board);
      }
      setShake(true);
      sound("invalid");
      top30Haptic([30, 40, 30], muted);
      showMessage(copy(
        lang,
        "ما كاين حتى تطابق — بدل جوج حدا بعضياتهم باش تجمع ثلاثة",
        "No match — swap neighbours to line up three",
        "Pas d'alignement — échange deux voisins pour en aligner trois",
      ));
      await sleep(reducedMotion() ? 30 : 240);
      setShake(false);
      busyRef.current = false;
      setBusy(false);
      drainBuffer();
      return;
    }
    busyRef.current = true;
    setBusy(true);
    if (tileA?.special && tileB?.special) {
      showCombo("💥 Special + Special!", 1400);
      sound("special");
      setCelebrate(true);
      window.setTimeout(() => setCelebrate(false), 700);
    } else {
      sound(outcome.bonusEarned ? "bonus" : "swap");
    }
    if (outcome.bonusEarned) {
      showFloat("🎁 +10 🪙 +1");
      top30Haptic([16, 40, 16], muted);
    }
    if (outcome.swappedBoard) setDisplayBoard(outcome.swappedBoard);
    stateRef.current = outcome.state;
    onStateChange(outcome.state);
    await sleep(reducedMotion() ? 30 : 140);
    await animateSteps(outcome.steps, outcome.swappedBoard ?? currentSession.board);
    if (outcome.shuffledForNoMoves) {
      showCombo(copy(lang, "خلطنا اللوحة!", "Board shuffled!", "Plateau mélangé !"));
      sound("power");
      await sleep(reducedMotion() ? 60 : 650);
    }
    if (outcome.state.matchSession) setDisplayBoard(outcome.state.matchSession.board);
    busyRef.current = false;
    setBusy(false);
    drainBuffer();
  };

  const playBlast = async (pos: Top30Pos) => {
    const currentState = stateRef.current;
    const currentSession = currentState.matchSession;
    if (busyRef.current || !currentSession || currentSession.phase !== "board") return;
    const outcome = top30UseBlast(currentState, pos);
    setBlastArmed(false);
    if (!outcome.steps.length) return;
    busyRef.current = true;
    setBusy(true);
    sound(outcome.bonusEarned ? "bonus" : "power");
    if (outcome.bonusEarned) showFloat("🎁 +10 🪙 +1");
    stateRef.current = outcome.state;
    onStateChange(outcome.state);
    await animateSteps(outcome.steps, currentSession.board);
    if (outcome.state.matchSession) setDisplayBoard(outcome.state.matchSession.board);
    busyRef.current = false;
    setBusy(false);
    drainBuffer();
  };

  const tapTile = (pos: Top30Pos) => {
    if (paused || session.phase !== "board") return;
    if (busyRef.current) {
      const first = bufferedSelectedRef.current;
      if (first && top30AreAdjacent(first, pos)) {
        bufferedRef.current = { a: first, b: pos };
        bufferedSelectedRef.current = null;
        showMessage(copy(lang, "تسجلت الحركة الجاية ⏳", "Next move queued ⏳", "Coup suivant en file ⏳"), 900);
      } else {
        bufferedSelectedRef.current = pos;
      }
      return;
    }
    if (blastArmed) {
      void playBlast(pos);
      return;
    }
    if (!selected) {
      setSelected(pos);
      sound("tap");
      return;
    }
    if (selected.row === pos.row && selected.col === pos.col) {
      setSelected(null);
      return;
    }
    if (top30AreAdjacent(selected, pos)) {
      void playSwap(selected, pos);
    } else {
      setSelected(pos);
      sound("tap");
    }
  };

  const swipeTile = (pos: Top30Pos, dx: number, dy: number) => {
    const target = Math.abs(dx) > Math.abs(dy)
      ? { row: pos.row, col: pos.col + (dx > 0 ? 1 : -1) }
      : { row: pos.row + (dy > 0 ? 1 : -1), col: pos.col };
    if (target.row < 0 || target.row >= board.length || target.col < 0 || target.col >= (board[0]?.length ?? 0)) {
      sound("invalid");
      setShake(true);
      window.setTimeout(() => setShake(false), 300);
      return;
    }
    if (blastArmed && !busyRef.current) void playBlast(pos);
    else void playSwap(pos, target);
  };

  const onTilePointerDown = (pos: Top30Pos) => (event: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = { pos, x: event.clientX, y: event.clientY, swiped: false };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* capture is best-effort */ }
  };
  const onTilePointerMove = (pos: Top30Pos) => (event: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.swiped || drag.pos.row !== pos.row || drag.pos.col !== pos.col) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    drag.swiped = true;
    swipeTile(pos, dx, dy);
  };
  const onTilePointerUp = (pos: Top30Pos) => () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag && !drag.swiped) tapTile(pos);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveTop30SoundMuted(next);
    if (!next) { playTop30Sound("tap", false); startTop30Ambience(false); }
  };

  const exitToLevels = () => {
    sound("tap");
    onStateChange(top30ExitMatch(state));
    onBack();
  };

  const hintKeys = new Set((session.hintMove ?? []).map((pos) => top30PosKey(pos)));
  const bonusKey = top30PosKey(session.bonusPos);
  const cropName = TOP30_CROP_NAMES[session.targetKind];
  const teachStep = session.phase === "intro" ? top30CurrentTeachStep(state) : null;

  return (
    <div className="m3-game-screen">
      <div className="m3-shell m3-shell--game" aria-label={copy(lang, "لوحة اللعب", "Game board", "Plateau de jeu")}>
        {/* grass HUD */}
        <div className="m3-grass-hud relative z-10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="m3-round-wood"
              aria-label={copy(lang, "وقف اللعب", "Pause", "Pause")}
              onClick={() => { sound("tap"); setPaused(true); }}
            >
              <span aria-hidden className="flex gap-1">
                <span className="block h-5 w-1.5 rounded bg-[#FFFBEB]" />
                <span className="block h-5 w-1.5 rounded bg-[#FFFBEB]" />
              </span>
            </button>
            <div className="m3-star-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(goalProgress * 100)}>
              <div className="m3-star-fill" style={{ width: `${Math.max(4, goalProgress * 100)}%` }} />
              {[0.33, 0.66, 0.97].map((at, i) => (
                <span
                  key={at}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${at * 100}%` }}
                  title={`★ ${thresholds[i] ?? ""}`}
                >
                  <StarIcon filled={goalProgress >= at} size={30} />
                  <span className="sr-only">{i + 1} · {thresholds[i] ?? ""}</span>
                </span>
              ))}
            </div>
            <button
              type="button"
              className="m3-round-wood"
              aria-label={copy(lang, "صندوق الكنز", "Treasure chest", "Coffre au trésor")}
              onClick={() => { sound("coin"); setChestInfo(true); }}
            >
              <ChestIcon size={38} />
            </button>
          </div>
          <div className="m3-hud-chips mt-1.5 flex items-center justify-center gap-1 text-sm">
            <span className="m3-chip">
              {session.kind === "verb" && mainVerb
                ? <span lang="fr">{node?.levelNumber}. {mainVerb.infinitive}</span>
                : session.kind === "review"
                  ? copy(lang, "سقي المراجعة", "Watering review", "Arrosage")
                  : copy(lang, "مهرجان الحصاد", "Harvest festival", "Fête de récolte")}
            </span>
            <span className="m3-chip">
              <span className="inline-block h-6 w-6"><Top30CropArt kind={session.targetKind} /></span>
              {top30CollectedTarget(session)}/{session.targetCount}
              <span className="sr-only">{copy(lang, cropName.darija, cropName.english, cropName.francais)}</span>
            </span>
            <span className="m3-chip">★ {session.score}/{session.targetScore}</span>
            <span className={`m3-chip ${nearWin ? "m3-chip-pulse !border-red-300 !bg-red-900/80" : session.movesLeft <= 5 ? "!border-red-300 !bg-red-900/70" : ""}`}>
              {session.movesLeft} {copy(lang, "حركة", "moves", "coups")}
            </span>
            <span className="m3-chip">
              ✓ {Math.min(session.missionsDone, session.missionsTarget)}/{session.missionsTarget}
            </span>
            <span className="m3-chip" aria-label={copy(lang, "شحن الكومبو", "Combo charge", "Charge combo")}>
              🔥 {session.answerCombo}
              <span className="m3-charge-dots" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className={comboCharge || i < session.answerCombo % 3 ? "is-on" : ""} />
                ))}
              </span>
            </span>
          </div>
          {(session.kind === "boss" || eventKind || replayGoal) && (
            <div className="m3-status-strip">
              {session.kind === "boss" && (
                <span className="flex items-center gap-0.5" aria-label={copy(lang, "أصدقاء المهرجان", "Festival friends", "Amis de la fête")}>
                  {session.verbIds.slice(0, 5).map((verbId) => (
                    <Top30FarmAvatar key={verbId} verbId={verbId} size={26} mood={mood} />
                  ))}
                  <span className="m3-bunting m3-bunting-small" aria-hidden>
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} className={i < Math.round((Math.min(festivalLights, 10) / 10) * 5) ? "is-lit" : ""} style={{ background: PARTICLE_COLORS[i % PARTICLE_COLORS.length] }} />
                    ))}
                  </span>
                </span>
              )}
              {eventKind && (
                <span {...dirProps(lang)} className="m3-event-chip">
                  {EVENT_BADGES[eventKind] ?? "✨"}{" "}
                  {copy(lang, "حدث خاص", "Special event", "Événement")}
                  {eventMovesLeft > 0 ? ` · ${eventMovesLeft} ${copy(lang, "حركات", "moves", "coups")}` : ""}
                </span>
              )}
              {replayGoal && (
                <span {...dirProps(lang)} className="m3-event-chip">
                  🎯 {replayGoal}{replayGoalDone ? " ✓" : ""}
                </span>
              )}
            </div>
          )}
        </div>

        {/* board */}
        <div className="m3-board-wrap relative z-10">
          {comboText && (
            <div key={comboText.id} className="m3-combo-text" role="status">{comboText.text}</div>
          )}
          {floatReward && (
            <div key={floatReward.id} className="m3-float-reward" role="status">{floatReward.text}</div>
          )}
          {session.combo >= 2 && (
            <div className="m3-combo-meter" aria-label={`Combo ${session.combo}`}>
              🔥 {"▰".repeat(Math.min(5, session.combo))}{"▱".repeat(Math.max(0, 5 - session.combo))}
            </div>
          )}
          <div
            className={`m3-board ${shake ? "m3-shake" : ""} ${celebrate ? "m3-board-celebrate" : ""} ${nearWin ? "m3-board-near-win" : ""} ${activeSkin ? `m3-board-skin-${activeSkin}` : ""}`}
            role="grid"
            aria-label={copy(lang, "لوحة الخضرة", "Vegetable board", "Plateau de légumes")}
          >
            {board.map((line, row) =>
              line.map((tile, col) => {
                const pos = { row, col };
                const key = top30PosKey(pos);
                const isSelected = selected?.row === row && selected?.col === col;
                const crop = TOP30_CROP_NAMES[tile.kind];
                const tileRecord = extra(tile);
                const phraseForm = str(tileRecord.phraseForm);
                const tileEvent = str(tileRecord.event);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    aria-label={`${copy(lang, crop.darija, crop.english, crop.francais)} ${row + 1}-${col + 1}${tile.special ? ` · ${tile.special}` : ""}${phraseForm ? ` · ${phraseForm}` : ""}${tileEvent ? ` · ${tileEvent}` : ""}`}
                    aria-pressed={isSelected}
                    className={`m3-tile ${isSelected ? "is-selected" : ""} ${hintKeys.has(key) ? "is-hint" : ""} ${clearing.has(key) ? "is-clearing" : ""} ${newIds.has(tile.id) ? "is-new" : ""} ${tile.special ? "is-special" : ""} ${key === bonusKey ? "is-bonus" : ""} ${phraseForm ? "is-phrase" : ""} ${tileEvent ? "is-event" : ""}`}
                    onPointerDown={onTilePointerDown(pos)}
                    onPointerMove={onTilePointerMove(pos)}
                    onPointerUp={onTilePointerUp(pos)}
                    onPointerCancel={() => { dragRef.current = null; }}
                    onClick={(event) => { if (event.detail === 0) tapTile(pos); }}
                  >
                    <Top30CropArt kind={tile.kind} />
                    {key === bonusKey && <span className="m3-bonus-badge" aria-hidden>🎁</span>}
                    {tileEvent && (
                      <span className="m3-event-badge" aria-hidden>{EVENT_BADGES[tileEvent] ?? "✨"}</span>
                    )}
                    {tile.special && (
                      <span className="m3-special-badge" aria-hidden>
                        {tile.special === "rainbow" ? "🌈" : tile.special === "bomb" ? "💣" : tile.special === "row" ? "↔" : "↕"}
                      </span>
                    )}
                    {phraseForm && (
                      <span lang="fr" className="m3-phrase-badge" aria-hidden>{phraseForm}</span>
                    )}
                    {clearing.has(key) && PARTICLE_DIRS.map(([dx, dy], i) => (
                      <span
                        key={i}
                        className="m3-particle"
                        aria-hidden
                        style={{
                          background: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
                          ["--dx" as string]: `${dx}px`,
                          ["--dy" as string]: `${dy}px`,
                        }}
                      />
                    ))}
                  </button>
                );
              }),
            )}
          </div>
          <p {...dirProps(lang)} className="m3-board-hint mt-1.5 text-center text-sm font-bold text-[#FDE68A]" aria-live="polite">
            {boardMessage ? boardMessage.text : blastArmed
              ? copy(lang, "اختار بلاصة الانفجار ⭐", "Tap where the star should explode ⭐", "Choisis où l'étoile explose ⭐")
              : top30BoardGoalMet(session) && !top30MissionsMet(session)
                ? copy(lang, "الهدف وصل! كمل مهمات الجمل اليومية", "Board goal done! Finish the daily-phrase missions", "Objectif atteint ! Termine les missions de phrases")
                : nearWin
                  ? copy(lang, "قربتي! حركة وحدة مزيانة وتكمل 🌟", "Nearly there! One good move finishes it 🌟", "Presque ! Un bon coup et c'est fini 🌟")
                  : copy(lang, `جمع ${session.targetCount} ${cropName.darija}: اسحب ولا اضغط جوج حدا بعضياتهم`, `Collect ${session.targetCount} ${cropName.english}: swipe, or tap two neighbours`, `Récolte ${session.targetCount} ${cropName.francais} : glisse, ou touche deux voisins`)}
          </p>
        </div>

        {/* wood power-up bar */}
        <div className="m3-wood-bar relative z-10">
          <div className="grid grid-cols-5 gap-2">
            <button
              type="button"
              className="m3-power"
              aria-label={`${mainVerb ? friendPersonalName(mainVerb.id, lang) : ""} · ${copy(lang, "عملات", "Coins", "Pièces")} ${state.coins}`}
              onClick={() => { sound("character"); top30Haptic(10, muted); showFloat("💧🌱", 900); }}
            >
              {mainVerb && (
                <Top30FarmAvatar verbId={mainVerb.id} size={40} mood={mood} growthStage={growth.stage} accessory={accessory} />
              )}
              <span className="m3-power-count"><CoinIcon size={13} /> {state.coins}</span>
            </button>
            <button
              type="button"
              className="m3-power"
              disabled={busy || session.phase !== "board" || !session.undoSnapshot || state.powerups.undo <= 0}
              aria-label={`${copy(lang, POWERUP_META.undo.darija, POWERUP_META.undo.english, POWERUP_META.undo.francais)} (${state.powerups.undo})`}
              onClick={() => { sound("power"); onStateChange(top30UseUndo(state)); setSelectedState(null); }}
            >
              <span className="m3-power-icon text-3xl leading-none" aria-hidden>↩</span>
              <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.undo.darija, POWERUP_META.undo.english, POWERUP_META.undo.francais)}</span>
              <span className="m3-power-count">{state.powerups.undo}</span>
            </button>
            <button
              type="button"
              className="m3-power"
              disabled={busy || session.phase !== "board" || state.powerups.hint <= 0}
              aria-label={`${copy(lang, POWERUP_META.hint.darija, POWERUP_META.hint.english, POWERUP_META.hint.francais)} (${state.powerups.hint})`}
              onClick={() => { sound("reveal"); onStateChange(top30UseHint(state)); }}
            >
              <span className="m3-power-icon text-3xl leading-none" aria-hidden>💡</span>
              <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.hint.darija, POWERUP_META.hint.english, POWERUP_META.hint.francais)}</span>
              <span className="m3-power-count">{state.powerups.hint}</span>
            </button>
            <button
              type="button"
              className={`m3-power ${blastArmed ? "is-armed" : ""} ${charge ? "is-charging" : ""}`}
              disabled={busy || session.phase !== "board" || state.powerups.blast <= 0}
              aria-pressed={blastArmed}
              aria-label={`${copy(lang, POWERUP_META.blast.darija, POWERUP_META.blast.english, POWERUP_META.blast.francais)} (${state.powerups.blast})`}
              onPointerDown={() => setCharge(true)}
              onPointerUp={() => setCharge(false)}
              onPointerLeave={() => setCharge(false)}
              onClick={() => { sound("power"); top30Haptic(20, muted); setBlastArmed((armed) => !armed); setSelectedState(null); }}
            >
              <span className="m3-power-icon text-3xl leading-none" aria-hidden>⭐</span>
              <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.blast.darija, POWERUP_META.blast.english, POWERUP_META.blast.francais)}</span>
              <span className="m3-power-count">{state.powerups.blast}</span>
            </button>
            <button
              type="button"
              className="m3-power"
              disabled={busy || session.phase !== "board" || state.powerups.shuffle <= 0}
              aria-label={`${copy(lang, POWERUP_META.shuffle.darija, POWERUP_META.shuffle.english, POWERUP_META.shuffle.francais)} (${state.powerups.shuffle})`}
              onClick={() => { sound("power"); onStateChange(top30UseShuffle(state)); setSelectedState(null); }}
            >
              <span className="m3-power-icon text-3xl leading-none" aria-hidden>🔀</span>
              <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.shuffle.darija, POWERUP_META.shuffle.english, POWERUP_META.shuffle.francais)}</span>
              <span className="m3-power-count">{state.powerups.shuffle}</span>
            </button>
          </div>
        </div>

        {/* overlays */}
        {session.phase === "intro" && teachStep && !busy && (
          <TeachCard
            lang={lang}
            state={state}
            session={session}
            sound={sound}
            onStateChange={onStateChange}
            onExit={exitToLevels}
          />
        )}
        {session.phase === "intro" && !teachStep && !busy && (
          <div className="m3-overlay m3-sheet-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "العب", "Play", "Jouer")}>
            <div className="m3-card m3-sheet text-center">
              <button
                type="button"
                className="m3-green-btn min-h-[64px] w-full text-xl"
                onClick={() => { sound("unlock"); onStateChange(top30AdvanceTeach(state)); }}
              >
                ▶ {copy(lang, "العب دابا", "Play now", "Jouer maintenant")}
              </button>
            </div>
          </div>
        )}

        {session.phase === "mission" && mission && !busy && (
          <MissionCard
            lang={lang}
            state={state}
            session={session}
            mission={mission}
            onStateChange={onStateChange}
            sound={sound}
            onExit={exitToLevels}
          />
        )}

        {session.phase === "board" && rewardPending && !busy && (
          <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "اختار المكافأة", "Choose your reward", "Choisis ta récompense")}>
            <div className="m3-card text-center">
              <MissionRewardChoices lang={lang} state={state} onStateChange={onStateChange} sound={sound} />
            </div>
          </div>
        )}

        {paused && (
          <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "وقف اللعب", "Paused", "Pause")}>
            <div className="m3-card text-center">
              <h4 {...dirProps(lang)} className="text-3xl font-black">
                {copy(lang, "وقفنا شوية", "Paused", "Pause")}
              </h4>
              <div className="mt-5 grid gap-3">
                <button type="button" className="m3-green-btn w-full text-lg" onClick={() => { sound("tap"); setPaused(false); }}>
                  ▶ {copy(lang, "كمل اللعب", "Resume", "Reprendre")}
                </button>
                <button
                  type="button"
                  className="m3-wood-btn min-h-[56px] w-full text-lg"
                  onClick={() => {
                    sound("tap");
                    setPaused(false);
                    setSelectedState(null);
                    setChestRevealedLocal(false);
                    onStateChange(top30RestartMatch(state));
                  }}
                >
                  ↻ {copy(lang, "عاود المستوى", "Restart level", "Recommencer")}
                </button>
                <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={toggleMute} aria-pressed={muted}>
                  {muted
                    ? copy(lang, "🔇 الصوت مسدود — شعّلو", "🔇 Sound off — turn on", "🔇 Son coupé — activer")
                    : copy(lang, "🔊 الصوت خدام — سكّتو", "🔊 Sound on — mute", "🔊 Son actif — couper")}
                </button>
                <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={exitToLevels}>
                  {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
                </button>
              </div>
            </div>
          </div>
        )}

        {chestInfo && (
          <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "صندوق الكنز", "Treasure chest", "Coffre au trésor")}>
            <div className="m3-card text-center">
              <span className="m3-chest"><ChestIcon size={76} /></span>
              <h4 {...dirProps(lang)} className="mt-2 text-2xl font-black">
                {copy(lang, "صندوق الحصاد", "Harvest chest", "Coffre de récolte")}
              </h4>
              <p {...dirProps(lang)} className="mt-2 font-bold opacity-80">
                {session.phase === "won" && !session.chestClaimed
                  ? copy(lang, "ربحتي! حل الصندوق وخود العملات وقوة زايدة.", "You won! Open the chest for coins and a power-up.", "Gagné ! Ouvre le coffre pour des pièces et un bonus.")
                  : session.chestClaimed
                    ? copy(lang, "الصندوق تحل صافي. برافو!", "Chest already opened. Bravo!", "Coffre déjà ouvert. Bravo !")
                    : copy(
                      lang,
                      "كمل الهدف والمهمات باش تربح الصندوق: عملات + قوة زايدة.",
                      "Finish the goal and missions to win the chest: coins + a power-up.",
                      "Termine l'objectif et les missions pour gagner le coffre : pièces + bonus.",
                    )}
              </p>
              <div className="mt-3 grid gap-1.5">
                {thresholds.map((threshold, i) => (
                  <p key={i} className="flex items-center justify-center gap-2 font-black">
                    <StarIcon filled={session.score >= threshold} size={22} />
                    ★ {threshold}
                  </p>
                ))}
              </div>
              {session.phase === "won" && !session.chestClaimed && chestChoices.length === 0 ? (
                <button
                  type="button"
                  className="m3-green-btn mt-4 w-full text-lg"
                  onClick={() => { sound("chestReveal"); top30Haptic([20, 40, 20], muted); onStateChange(top30ClaimChest(state)); setChestInfo(false); }}
                >
                  {copy(lang, "حل الصندوق", "Open the chest", "Ouvrir le coffre")}
                </button>
              ) : (
                <button type="button" className="m3-green-btn mt-4 w-full text-lg" onClick={() => setChestInfo(false)}>
                  {copy(lang, "كمل اللعب", "Keep playing", "Continuer")}
                </button>
              )}
            </div>
          </div>
        )}

        {session.phase === "won" && !busy && (
          <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "ربحتي", "You win", "Gagné")}>
            <FlyingCoins active />
            <div className="m3-card m3-win-card text-center">
              <div className="m3-confetti" aria-hidden>
                {PARTICLE_COLORS.concat(PARTICLE_COLORS).map((color, i) => (
                  <span key={i} style={{ background: color, left: `${6 + i * 8}%`, animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
              {mainVerb && (
                <div className="flex items-end justify-center gap-2">
                  <Top30FarmAvatar verbId={mainVerb.id} size={64} mood="win" growthStage={3} accessory={accessory} />
                  <Top30GrowthPlant stage={3} size={52} />
                </div>
              )}
              <div className="flex items-end justify-center gap-1" aria-label={`${session.starsEarned} / 3`}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="top30-star-pop" style={{ animationDelay: `${i * 0.16}s` }}>
                    <StarIcon filled={session.starsEarned > i} size={i === 1 ? 64 : 48} />
                  </span>
                ))}
              </div>
              <h4 {...dirProps(lang)} className="mt-1 text-4xl font-black text-[#4D7C0F]">
                {copy(lang, "حصاد كامل! 🌾", "Full harvest! 🌾", "Récolte complète ! 🌾")}
              </h4>
              {mainVerb && session.kind === "verb" && (
                <p className="mt-1">
                  <span lang="fr" className="text-3xl font-black">{mainVerb.infinitive}</span>{" "}
                  <span {...dirProps(lang)} className="text-2xl font-bold">{meaningText(mainVerb, lang)}</span>
                </p>
              )}
              {mainVerb && <FriendBubble lang={lang} text={moodBubble(lang, "win", mainVerb.id)} />}
              <p className="mt-2 font-black text-[#92400E]">
                ★ {session.score} · <CoinIcon size={16} /> +{coinsCountUp} · XP +{xpCountUp}
                {" · "}✓ {session.missionsDone}/{session.missionsTarget}
              </p>
              <div className="mt-2 flex items-center justify-center gap-3">
                {thresholds.map((threshold, i) => (
                  <span key={i} className="inline-flex items-center gap-1 font-black">
                    <StarIcon filled={session.score >= threshold} size={20} /> {threshold}
                  </span>
                ))}
              </div>
              {bonusCascadeMoves > 0 && (
                <p {...dirProps(lang)} className="mt-2 font-black text-[#365314]" role="status">
                  🎆 {copy(
                    lang,
                    `الحركات اللي بقات ولات انفجار مكافأة ×${bonusCascadeMoves}`,
                    `Leftover moves became a bonus cascade ×${bonusCascadeMoves}`,
                    `Les coups restants sont devenus une cascade bonus ×${bonusCascadeMoves}`,
                  )}
                </p>
              )}
              {replayGoal && (
                <p {...dirProps(lang)} className="mt-1 font-bold opacity-80">
                  🎯 {replayGoal}{replayGoalDone ? " ✓" : ""}
                </p>
              )}
              {!session.chestClaimed ? (
                chestChoices.length > 0 ? (
                  <div className="mt-3">
                    {!chestRevealed ? (
                      <button
                        type="button"
                        className="m3-wood-btn m3-chest-tap min-h-[76px] w-full text-lg"
                        onClick={() => { sound("chestReveal"); top30Haptic([20, 40, 20], muted); setChestRevealedLocal(true); }}
                      >
                        <span className="m3-chest"><ChestIcon size={44} /></span>
                        {copy(lang, "اضغط على الصندوق باش يتحل", "Tap the chest to reveal", "Touche le coffre pour révéler")}
                      </button>
                    ) : (
                      <>
                        <p {...dirProps(lang)} className="font-black text-[#92400E]">
                          {copy(lang, "اختار هدية وحدة", "Pick one gift", "Choisis un cadeau")}
                        </p>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {chestChoices.slice(0, 3).map((choice, index) => {
                            const view = chestChoiceView(lang, choice, index);
                            return (
                              <button
                                key={index}
                                type="button"
                                className="m3-reward-choice m3-chest-slot"
                                style={{ animationDelay: `${index * 0.12}s` }}
                                onClick={() => {
                                  sound("coinFly");
                                  top30Haptic([20, 40, 20], muted);
                                  const next = callLogic<Top30MethodState | null>(
                                    "top30ClaimChestChoice", null, state, index,
                                  );
                                  onStateChange(next ?? top30ClaimChest(state));
                                }}
                              >
                                <span className="text-3xl" aria-hidden>{view.icon}</span>
                                <span {...dirProps(lang)} className="text-sm font-black leading-tight">{view.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="m3-wood-btn mt-4 min-h-[64px] w-full text-lg"
                    onClick={() => { sound("chestReveal"); top30Haptic([20, 40, 20], muted); onStateChange(top30ClaimChest(state)); }}
                  >
                    <span className="m3-chest"><ChestIcon size={36} /></span>
                    {copy(lang, "حل صندوق الحصاد", "Open the harvest chest", "Ouvrir le coffre")}
                  </button>
                )
              ) : (
                <p {...dirProps(lang)} className="mt-3 font-black text-[#4D7C0F]" role="status">
                  {copy(lang, "الصندوق تحل ✓", "Chest opened ✓", "Coffre ouvert ✓")}
                </p>
              )}
              <div className="mt-4 grid gap-3">
                {nextNodeId && (
                  <button
                    type="button"
                    className="m3-green-btn min-h-[64px] w-full text-xl"
                    onClick={() => { sound("unlock"); setChestRevealedLocal(false); onOpenLevel(nextNodeId); }}
                  >
                    ▶ {copy(lang, "المستوى اللي جاي", "Next level", "Niveau suivant")}
                  </button>
                )}
                <button
                  type="button"
                  className="m3-wood-btn min-h-[56px] w-full text-lg"
                  onClick={() => { sound("tap"); setChestRevealedLocal(false); onStateChange(top30RestartMatch(state)); }}
                >
                  ↻ {copy(lang, "عاود باش تجيب نجوم كثر", "Replay for more stars", "Rejouer pour plus d'étoiles")}
                </button>
                <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={exitToLevels}>
                  {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
                </button>
              </div>
            </div>
          </div>
        )}

        {session.phase === "lost" && !busy && (
          <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "سالات الحركات", "Out of moves", "Plus de coups")}>
            <div className="m3-card text-center">
              {mainVerb ? (
                <div className="flex justify-center">
                  <Top30FarmAvatar verbId={mainVerb.id} size={84} mood="thirsty" growthStage={growth.stage} accessory={accessory} />
                </div>
              ) : (
                <div className="text-6xl" aria-hidden>🌧</div>
              )}
              <h4 {...dirProps(lang)} className="mt-2 text-3xl font-black">
                {copy(lang, "سالات الحركات", "Out of moves", "Plus de coups")}
              </h4>
              {mainVerb && <FriendBubble lang={lang} text={moodBubble(lang, "thirsty", mainVerb.id)} />}
              <p {...dirProps(lang)} className="mt-2 font-bold opacity-80">
                {copy(
                  lang,
                  `جمعتي ${top30CollectedTarget(session)}/${session.targetCount} ${cropName.darija} و ${session.missionsDone}/${session.missions.length} مهمة. قريب!`,
                  `You collected ${top30CollectedTarget(session)}/${session.targetCount} ${cropName.english} and ${session.missionsDone}/${session.missions.length} missions. Close!`,
                  `Tu as récolté ${top30CollectedTarget(session)}/${session.targetCount} ${cropName.francais} et ${session.missionsDone}/${session.missions.length} missions. Presque !`,
                )}
              </p>
              <div className="mt-5 grid gap-3">
                {!session.continuedWithCoins && (
                  <button
                    type="button"
                    disabled={state.coins < TOP30_CONTINUE_PRICE}
                    className="m3-green-btn min-h-[64px] w-full text-lg"
                    onClick={() => { sound("coin"); onStateChange(top30ContinueWithCoins(state)); }}
                  >
                    +{TOP30_CONTINUE_MOVES} {copy(lang, "حركات", "moves", "coups")} · <CoinIcon size={16} /> {TOP30_CONTINUE_PRICE}
                    {state.coins < TOP30_CONTINUE_PRICE
                      ? ` (${copy(lang, "ما عندكش عملات كافية", "not enough coins", "pas assez de pièces")})`
                      : ""}
                  </button>
                )}
                <button
                  type="button"
                  className="m3-wood-btn min-h-[60px] w-full text-lg"
                  onClick={() => { sound("tap"); setChestRevealedLocal(false); onStateChange(top30RestartMatch(state)); }}
                >
                  ↻ {copy(lang, "عاود المستوى", "Retry level", "Réessayer")}
                </button>
                <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={exitToLevels}>
                  {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Real-audio button: only ever rendered when a verified recording helper
 * returns a recording for this exact text. No recording = no button at
 * all (never a fake or synthetic voice). Speaker/source/licence credited.
 */
function RealAudioButton({
  lang,
  text,
  sound,
}: {
  lang: HelpLang;
  text: string;
  sound: (kind: Top30SoundKind) => void;
}) {
  const recording = top30RealAudioFor(text);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  if (!recording) return null;
  const credit = [recording.speaker, recording.source, recording.licence].filter(Boolean).join(" · ");
  return (
    <span className="m3-real-audio">
      <button
        type="button"
        className="m3-wood-btn min-h-[44px]"
        aria-pressed={playing}
        title={credit || undefined}
        aria-label={`${copy(lang, "سمع بصوت حقيقي", "Listen — real voice", "Écouter — vraie voix")}${credit ? ` · ${credit}` : ""}`}
        onClick={() => {
          sound("tap");
          if (!audioRef.current) {
            audioRef.current = new Audio(recording.url);
            audioRef.current.addEventListener("ended", () => setPlaying(false));
            audioRef.current.addEventListener("error", () => setPlaying(false));
          }
          if (playing) {
            audioRef.current.pause();
            setPlaying(false);
          } else {
            void audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
          }
        }}
      >
        {playing ? "⏸" : "▶"} {copy(lang, "صوت حقيقي", "Real voice", "Vraie voix")}
      </button>
      {credit && <span className="m3-real-audio-credit">{credit}</span>}
    </span>
  );
}
